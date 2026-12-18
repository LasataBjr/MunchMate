import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const fixture = mkdtempSync(join(tmpdir(), "grab24-checkout-test-"));
Object.assign(process.env, {
  DB_PATH: join(fixture, "checkout.db"),
  NODE_ENV: "test",
  JWT_SECRET: "isolated-grab24-checkout-test-secret",
  FONEPAY_ENV: "uat",
  FONEPAY_BASE_URL: "https://fonepay.example.test",
  FONEPAY_MERCHANT_CODE: "TEST",
  FONEPAY_USERNAME: "fixture",
  FONEPAY_PASSWORD: "fixture",
  FONEPAY_SECRET_KEY: "fixture",
});

const migrated = spawnSync(process.execPath, ["--import", "tsx", "src/database/migrate.ts"], {
  encoding: "utf8",
});
assert.equal(migrated.status, 0, migrated.stderr);

const { db } = await import("../database/connection.js");
const { addMachineToInventory, createWarehouse, getInventorySummary } = await import("../services/inventory.service.js");
const {
  initiateFonepayPayment, checkFonepayPaymentStatus, initiatePayment, simulatePayment,
  reconcilePendingFonepayPayment,
} = await import("../services/payment.service.js");

let qrRequests = 0;
let providerStatus = "failed";
globalThis.fetch = async (url, options) => {
  assert.equal(new URL(String(url)).hostname, "fonepay.example.test");
  const { prn, merchantCode } = JSON.parse(String(options?.body));

  if (String(url).endsWith("thirdPartyDynamicQrDownload")) {
    qrRequests++;
    return Response.json({ success: true, status: "CREATED", statusCode: 201, qrMessage: "fixture-qr" });
  }

  assert.ok(String(url).endsWith("thirdPartyDynamicQrGetStatus"));
  return Response.json({ prn, merchantCode, paymentStatus: providerStatus, fonepayTraceId: "test-transaction" });
};

try {
  db.exec(`
    INSERT OR IGNORE INTO roles(name) VALUES ('Admin');
    INSERT INTO users(role_id,name,email,password_hash)
      SELECT id,'Fixture','admin@example.test','fixture' FROM roles WHERE name='Admin';
    INSERT INTO machine_categories(name) VALUES ('Test');
    INSERT INTO machine_models(category_id,name,slug,model_number,base_price_paisa)
      VALUES (1,'Test machine','test-machine','T1',100);
  `);
  const adminId = (db.prepare("SELECT id FROM users WHERE email='admin@example.test'").get() as { id: number }).id;
  createWarehouse("Test warehouse", "Test address");
  assert.ok(addMachineToInventory(1, "LAST-UNIT").success);

  function createOrder(label: string, lines = 1) {
    const customerId = Number(db.prepare(`
      INSERT INTO customers(customer_type,name,phone) VALUES ('individual',?,'0000000000')
    `).run(label).lastInsertRowid);
    const enquiry = db.prepare("INSERT INTO enquiries(customer_id,enquiry_number) VALUES (?,?)")
      .run(customerId, `ENQ-${label}`).lastInsertRowid;
    const quote = db.prepare(`
      INSERT INTO quotations(enquiry_id,quotation_number,version_number,subtotal_paisa,total_amount_paisa,created_by)
      VALUES (?,?,1,?,?,?)
    `).run(enquiry, `Q-${label}`, lines * 100, lines * 100, adminId).lastInsertRowid;
    const orderId = Number(db.prepare(`
      INSERT INTO orders(customer_id,quotation_id,order_number,payment_status,subtotal_paisa,total_amount_paisa)
      VALUES (?,?,?,'unpaid',?,?)
    `).run(customerId, quote, `O-${label}`, lines * 100, lines * 100).lastInsertRowid);
    for (let i = 0; i < lines; i++) {
      const quoteItem = db.prepare(`
        INSERT INTO quotation_items(quotation_id,machine_model_id,description,quantity,unit_price_paisa,line_total_paisa)
        VALUES (?,1,'Test machine',1,100,100)
      `).run(quote).lastInsertRowid;
      db.prepare(`
        INSERT INTO order_items(order_id,quotation_item_id,machine_model_id,description,quantity,unit_price_paisa,line_total_paisa)
        VALUES (?,?,1,'Test machine',1,100,100)
      `).run(orderId, quoteItem);
    }
    return { orderId, customerId };
  }

  const a = createOrder("A");
  const b = createOrder("B");
  const tooMany = createOrder("too-many", 2);
  const requestQr = ({ orderId, customerId }: typeof a) => initiateFonepayPayment(orderId, customerId);

  assert.deepEqual(await requestQr(tooMany), { success: false, code: "OUT_OF_STOCK" });
  const [first, second] = await Promise.all([requestQr(a), requestQr(b)]);
  assert.ok(first.success);
  assert.deepEqual(second, { success: false, code: "OUT_OF_STOCK" });
  assert.equal(qrRequests, 1);
  assert.equal((getInventorySummary()[0] as { available_quantity: number }).available_quantity, 0);
  assert.deepEqual(initiatePayment(b.orderId, b.customerId), { success: false, code: "OUT_OF_STOCK" });
  assert.ok((await requestQr(a)).success);
  assert.equal(qrRequests, 1);

  const ambiguous = await checkFonepayPaymentStatus(first.payment.id, a.customerId);
  assert.ok(ambiguous.success && ambiguous.verificationRequired);
  assert.deepEqual(await requestQr(b), { success: false, code: "OUT_OF_STOCK" });

  providerStatus = "expired";
  db.prepare("UPDATE payments SET initiated_at = datetime('now', '-2 minutes') WHERE id = ?")
    .run(first.payment.id);
  await reconcilePendingFonepayPayment();
  assert.equal((db.prepare("SELECT status FROM payments WHERE id = ?").get(first.payment.id) as { status: string }).status, "expired");
  const expired = await checkFonepayPaymentStatus(first.payment.id, a.customerId);
  assert.ok(expired.success && expired.paymentStatus === "expired");
  const next = await requestQr(b);
  assert.ok(next.success);

  providerStatus = "success";
  const paid = await checkFonepayPaymentStatus(next.payment.id, b.customerId);
  assert.ok(paid.success && paid.paymentStatus === "successful");
  const repeated = await checkFonepayPaymentStatus(next.payment.id, b.customerId);
  assert.ok(repeated.success && repeated.alreadyProcessed);
  assert.deepEqual(db.prepare("SELECT order_id FROM inventory_reservations").all(), [{ order_id: b.orderId }]);
  assert.deepEqual(await requestQr(a), { success: false, code: "OUT_OF_STOCK" });

  assert.ok(addMachineToInventory(1, "SIMULATOR-UNIT").success);
  const simulated = initiatePayment(a.orderId, a.customerId);
  assert.ok(simulated.success);
  const c = createOrder("C");
  assert.deepEqual(await requestQr(c), { success: false, code: "OUT_OF_STOCK" });
  assert.ok(simulatePayment(simulated.payment.id, a.customerId, "failed").success);
  assert.ok((await requestQr(c)).success);

  console.log("PASS: stock holds, simultaneous checkout, repeated models, ambiguous status, expiry, and successful reservation.");
} finally {
  db.close();
}
