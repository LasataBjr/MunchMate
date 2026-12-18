
import { randomBytes } from "node:crypto";
import { db } from "../database/connection.js";
import { checkFonepayStatus, createFonepayPrn, FonepayPreflightError, generateFonepayQr, getFonepayConfig, } from "./providers/fonepay.provider.js";
import {
  canHoldOrderStock,
  reserveOrderInventory,
  reserveOrderInventoryInTransaction,
} from "./inventory.service.js";

type PaymentMethod = "qr" | "mobile_banking";
type FonepayInitiationResult =
  | {
      success: true;
      payment: Payment;
      qrMessage: string | null;
      reused: boolean;
    }
  | {
      success: false;
      code:
        | "ORDER_NOT_FOUND"
        | "ORDER_ALREADY_PAID"
        | "ORDER_CANCELLED"
        | "PAYMENT_AMOUNT_INVALID"
        | "OUT_OF_STOCK"
        | "PAYMENT_PROVIDER_CONFLICT"
        | "PAYMENT_ALREADY_PROCESSING"
        | "FONEPAY_NOT_CONFIGURED"
        | "PAYMENT_PROVIDER_UNAVAILABLE";
    };

type SimulationOutcome = "successful" | "failed" | "expired";


type PaymentProgress = {
  totalAmountPaisa: number;
  amountPaidPaisa: number;
  remainingAmountPaisa: number;
  nextPaymentAmountPaisa: number;
};

function getPaymentProgress(orderId: number, totalAmountPaisa: number): PaymentProgress {
  const result = db.prepare(`
    SELECT COALESCE(SUM(amount_paisa), 0) AS amount_paid
    FROM payments
    WHERE order_id = ?
      AND status = 'successful'
  `).get(orderId) as { amount_paid: number };

  const amountPaidPaisa = Number(result.amount_paid);

  if (
    !Number.isSafeInteger(totalAmountPaisa) ||
    totalAmountPaisa <= 0 ||
    !Number.isSafeInteger(amountPaidPaisa) ||
    amountPaidPaisa < 0 ||
    amountPaidPaisa > totalAmountPaisa
  ) {
    throw new Error("INVALID_PAYMENT_PROGRESS");
  }

  const remainingAmountPaisa = totalAmountPaisa - amountPaidPaisa;

  // First payment is 50%, rounded up to the next paisa.
  // Subsequent payment is the exact remaining balance.
  const nextPaymentAmountPaisa =
    amountPaidPaisa === 0
      ? Math.ceil(totalAmountPaisa / 2)
      : remainingAmountPaisa;

  return {
    totalAmountPaisa,
    amountPaidPaisa,
    remainingAmountPaisa,
    nextPaymentAmountPaisa,
  };
}

function getOrderPaymentStatus(
  totalAmountPaisa: number,
  amountPaidPaisa: number
): "unpaid" | "partially_paid" | "paid" {
  if (amountPaidPaisa >= totalAmountPaisa) return "paid";
  if (amountPaidPaisa > 0) return "partially_paid";
  return "unpaid";
}


type Payment = {
  id: number;
  order_id: number;
  provider: string;
  payment_method: string | null;
  amount_paisa: number;
  currency: string;
  status: string;
  provider_reference: string;
  initiated_at: string;
};

type FonepayPayment = Payment & {
  qr_message: string | null;
  qr_status: string;
};

type PaymentInitiationResult =
  | { success: true; payment: Payment; reused: boolean }
  | {
      success: false;
      code:
        | "ORDER_NOT_FOUND"
        | "ORDER_ALREADY_PAID"
        | "ORDER_CANCELLED"
        | "PAYMENT_AMOUNT_INVALID"
        | "OUT_OF_STOCK"
        | "PAYMENT_PROVIDER_CONFLICT";
    };


export function initiatePayment(
  orderId: number,
  customerId: number,
  paymentMethod?: PaymentMethod
): PaymentInitiationResult {
  const transaction = db.transaction(() => {
    const order = db.prepare(`
      SELECT id, customer_id, total_amount_paisa, payment_status, status
      FROM orders
      WHERE id = ? AND customer_id = ?
    `).get(orderId, customerId) as
      | {
          id: number;
          customer_id: number;
          total_amount_paisa: number;
          payment_status: string;
          status: string;
        }
      | undefined;

    if (!order) {
      return { success: false, code: "ORDER_NOT_FOUND" } as const;
    }

    if (order.payment_status === "paid") {
      return { success: false, code: "ORDER_ALREADY_PAID" } as const;
    }

    if (order.status === "cancelled") {
      return { success: false, code: "ORDER_CANCELLED" } as const;
    }

    if (
      !Number.isSafeInteger(order.total_amount_paisa) ||
      order.total_amount_paisa <= 0
    ) {
      return { success: false, code: "PAYMENT_AMOUNT_INVALID" } as const;
    }

    const progress = getPaymentProgress(
      order.id,
      order.total_amount_paisa
    );

    if (progress.nextPaymentAmountPaisa <= 0) {
      return { success: false, code: "ORDER_ALREADY_PAID" } as const;
    }

    const existingPayment = db.prepare(`
      SELECT id, order_id, provider, payment_method, amount_paisa,
             currency, status, provider_reference, initiated_at
      FROM payments
      WHERE order_id = ? AND status = 'pending'
    `).get(order.id) as Payment | undefined;

    if (existingPayment) {
      if (existingPayment.provider !== "development_simulator") {
        return {
          success: false,
          code: "PAYMENT_PROVIDER_CONFLICT",
        } as const;
      }

      if (
        existingPayment.amount_paisa !== progress.nextPaymentAmountPaisa ||
        existingPayment.currency !== "NPR"
      ) {
        return {
          success: false,
          code: "PAYMENT_AMOUNT_INVALID",
        } as const;
      }

      return {
        success: true,
        payment: existingPayment,
        reused: true,
      } as const;
    }

    // Only the first payment needs a temporary stock hold.
    if (
      progress.amountPaidPaisa === 0 &&
      !canHoldOrderStock(order.id)
    ) {
      return { success: false, code: "OUT_OF_STOCK" } as const;
    }

    const providerReference =
      `DEV-${Date.now()}-${randomBytes(8).toString("hex").toUpperCase()}`;

    const result = db.prepare(`
      INSERT INTO payments (
        order_id, provider, payment_method, amount_paisa,
        currency, status, provider_reference
      )
      VALUES (?, 'development_simulator', ?, ?, 'NPR', 'pending', ?)
    `).run(
      order.id,
      paymentMethod ?? null,
      progress.nextPaymentAmountPaisa,
      providerReference
    );

    const orderPaymentStatus =
      progress.amountPaidPaisa === 0 ? "pending" : "partially_paid";

    db.prepare(`
      UPDATE orders
      SET payment_status = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(orderPaymentStatus, order.id);

    const payment = db.prepare(`
      SELECT id, order_id, provider, payment_method, amount_paisa,
             currency, status, provider_reference, initiated_at
      FROM payments
      WHERE id = ?
    `).get(result.lastInsertRowid) as Payment;

    return {
      success: true,
      payment,
      reused: false,
    } as const;
  });

  return transaction.immediate();
}


// Initiate a Fonepay payment returns the payment details and QR code if successful

export async function initiateFonepayPayment(
  orderId: number,
  customerId: number
): Promise<FonepayInitiationResult> {
  const transaction = db.transaction(() => {
    const order = db.prepare(`
      SELECT id, total_amount_paisa, payment_status, status, order_number
      FROM orders
      WHERE id = ? AND customer_id = ?
    `).get(orderId, customerId) as
      | {
          id: number;
          total_amount_paisa: number;
          payment_status: string;
          status: string;
          order_number: string;
        }
      | undefined;

    if (!order) {
      return { success: false, code: "ORDER_NOT_FOUND" } as const;
    }

    if (order.payment_status === "paid") {
      return { success: false, code: "ORDER_ALREADY_PAID" } as const;
    }

    if (order.status === "cancelled") {
      return { success: false, code: "ORDER_CANCELLED" } as const;
    }

    if (
      !Number.isSafeInteger(order.total_amount_paisa) ||
      order.total_amount_paisa <= 0
    ) {
      return { success: false, code: "PAYMENT_AMOUNT_INVALID" } as const;
    }

    const progress = getPaymentProgress(
      order.id,
      order.total_amount_paisa
    );

    if (progress.nextPaymentAmountPaisa <= 0) {
      return { success: false, code: "ORDER_ALREADY_PAID" } as const;
    }

    const existing = db.prepare(`
      SELECT id, order_id, provider, payment_method, amount_paisa,
             currency, status, provider_reference, initiated_at,
             qr_message, qr_status
      FROM payments
      WHERE order_id = ? AND status = 'pending'
    `).get(order.id) as FonepayPayment | undefined;

    if (existing) {
      if (existing.provider !== "fonepay") {
        return {
          success: false,
          code: "PAYMENT_PROVIDER_CONFLICT",
        } as const;
      }

      if (
        existing.amount_paisa !== progress.nextPaymentAmountPaisa ||
        existing.currency !== "NPR"
      ) {
        return {
          success: false,
          code: "PAYMENT_AMOUNT_INVALID",
        } as const;
      }

      return {
        success: true,
        payment: existing,
        qrMessage:
          existing.qr_status === "created"
            ? existing.qr_message
            : null,
        reused: true,
      } as const;
    }

    const config = getFonepayConfig();

    if (!config) {
      return { success: false, code: "FONEPAY_NOT_CONFIGURED" } as const;
    }

    // Only the first payment needs a temporary stock hold.
    if (
      progress.amountPaidPaisa === 0 &&
      !canHoldOrderStock(order.id)
    ) {
      return { success: false, code: "OUT_OF_STOCK" } as const;
    }

    const prn = createFonepayPrn();

    const result = db.prepare(`
      INSERT INTO payments (
        order_id, provider, payment_method, amount_paisa,
        currency, status, provider_reference, qr_status, qr_attempted_at
      )
      VALUES (?, 'fonepay', 'qr', ?, 'NPR', 'pending', ?, 'requesting', CURRENT_TIMESTAMP)
    `).run(
      order.id,
      progress.nextPaymentAmountPaisa,
      prn
    );

    const orderPaymentStatus =
      progress.amountPaidPaisa === 0 ? "pending" : "partially_paid";

    db.prepare(`
      UPDATE orders
      SET payment_status = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(orderPaymentStatus, order.id);

    const payment = db.prepare(`
      SELECT id, order_id, provider, payment_method, amount_paisa,
             currency, status, provider_reference, initiated_at,
             qr_message, qr_status
      FROM payments
      WHERE id = ?
    `).get(result.lastInsertRowid) as FonepayPayment;

    return {
      success: true,
      payment,
      config,
      qrMessage: null,
      reused: false,
    } as const;
  });

  const created = transaction.immediate();

  if (!created.success) return created;

  if (created.qrMessage) return created;

  if (created.reused) {
    return {
      success: false,
      code: "PAYMENT_ALREADY_PROCESSING",
    };
  }

  try {
    const qr = await generateFonepayQr(
      created.config,
      created.payment.provider_reference,
      created.payment.amount_paisa,
      `Order ${created.payment.order_id}`
    );

    const qrUpdate = db.prepare(`
      UPDATE payments
      SET
        qr_message = ?,
        qr_status = 'created',
        qr_created_at = CURRENT_TIMESTAMP,
        qr_error_code = NULL,
        qr_error_at = NULL
      WHERE id = ?
        AND status = 'pending'
        AND provider = 'fonepay'
        AND qr_status = 'requesting'
    `).run(qr.qrMessage, created.payment.id);

    if (qrUpdate.changes !== 1) {
      throw new Error("Could not save Fonepay QR code");
    }

    const updatedPayment = db.prepare(`
      SELECT id, order_id, provider, payment_method, amount_paisa,
             currency, status, provider_reference, initiated_at,
             qr_message, qr_status
      FROM payments
      WHERE id = ?
    `).get(created.payment.id) as FonepayPayment | undefined;

    if (!updatedPayment || !updatedPayment.qr_message) {
      throw new Error("Fonepay QR code was not saved");
    }

    return {
      success: true,
      payment: updatedPayment,
      qrMessage: qr.qrMessage,
      reused: false,
    };
  } catch (error) {
    if (error instanceof FonepayPreflightError) {
      const releaseAttempt = db.transaction(() => {
        const released = db.prepare(`
          UPDATE payments
          SET status = 'failed',
              qr_status = 'rejected',
              qr_error_code = 'QR_PREFLIGHT_FAILED',
              qr_error_at = CURRENT_TIMESTAMP
          WHERE id = ?
            AND provider = 'fonepay'
            AND status = 'pending'
            AND qr_status = 'requesting'
        `).run(created.payment.id);

        if (released.changes === 1) {
          const order = db.prepare(`
            SELECT total_amount_paisa
            FROM orders
            WHERE id = ?
          `).get(created.payment.order_id) as
            | { total_amount_paisa: number }
            | undefined;

          if (!order) {
            throw new Error("ORDER_NOT_FOUND");
          }

          const progress = getPaymentProgress(
            created.payment.order_id,
            order.total_amount_paisa
          );

          db.prepare(`
            UPDATE orders
            SET payment_status = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
          `).run(
            getOrderPaymentStatus(
              progress.totalAmountPaisa,
              progress.amountPaidPaisa
            ),
            created.payment.order_id
          );
        }
      });

      releaseAttempt();

      return { success: false, code: "PAYMENT_PROVIDER_UNAVAILABLE" };
    }

    db.prepare(`
      UPDATE payments
      SET
        qr_status = 'unknown',
        qr_error_code = 'QR_GENERATION_UNCERTAIN',
        qr_error_at = CURRENT_TIMESTAMP
      WHERE id = ?
        AND provider = 'fonepay'
        AND status = 'pending'
        AND qr_status = 'requesting'
    `).run(created.payment.id);

    if (process.env.NODE_ENV === "development") {
      console.error(
        "[Fonepay QR generation failed]",
        error instanceof Error ? error.message : "Unknown error"
      );
    }

    return {
      success: false,
      code: "PAYMENT_ALREADY_PROCESSING",
    };
  }
}


// Check the status of a Fonepay payment by its PRN
type FonepayStatusCheckResult =
  | {
      success: true;
      paymentStatus: "pending" | "successful" | "failed" | "expired";
      paymentId: number;
      orderId: number;
      transactionId: string | null;
      alreadyProcessed?: boolean;
      verificationRequired?: boolean;
    }
  | {
      success: false;
      code:
        | "PAYMENT_NOT_FOUND"
        | "PAYMENT_PROVIDER_INVALID"
        | "PAYMENT_AMOUNT_INVALID"
        | "ORDER_ALREADY_PAID"
        | "ORDER_CANCELLED"
        | "PAYMENT_STATE_CONFLICT";
    };



export async function checkFonepayPaymentStatus(
  paymentId: number,
  customerId: number
): Promise<FonepayStatusCheckResult> {
  const payment = db.prepare(`
    SELECT
      p.id,
      p.order_id,
      p.provider,
      p.amount_paisa,
      p.currency,
      p.status,
      p.provider_reference,
      p.provider_transaction_id,
      o.total_amount_paisa,
      o.payment_status AS order_payment_status,
      o.status AS order_status
    FROM payments p
    JOIN orders o ON o.id = p.order_id
    WHERE p.id = ? AND o.customer_id = ?
  `).get(paymentId, customerId) as
    | {
        id: number;
        order_id: number;
        provider: string;
        amount_paisa: number;
        currency: string;
        status: string;
        provider_reference: string;
        provider_transaction_id: string | null;
        total_amount_paisa: number;
        order_payment_status: string;
        order_status: string;
      }
    | undefined;

  if (!payment) {
    return { success: false, code: "PAYMENT_NOT_FOUND" };
  }

  if (payment.provider !== "fonepay") {
    return { success: false, code: "PAYMENT_PROVIDER_INVALID" };
  }

  // An already confirmed payment does not need another provider check.
  // We still retry inventory reservation in case an earlier attempt failed.
  if (payment.status === "successful") {
    try {
      const reservation = reserveOrderInventory(payment.order_id);

      if (!reservation.success) {
        console.warn("[Confirmed payment awaiting stock]", {
          orderId: payment.order_id,
          code: reservation.code,
        });
      }
    } catch (inventoryError) {
      console.error(
        "[Payment confirmed but inventory reservation failed]",
        {
          orderId: payment.order_id,
          error:
            inventoryError instanceof Error
              ? inventoryError.message
              : "Unknown error",
        }
      );
    }

    return {
      success: true,
      paymentStatus: "successful",
      paymentId: payment.id,
      orderId: payment.order_id,
      transactionId: payment.provider_transaction_id,
      alreadyProcessed: true,
    };
  }

  if (payment.status === "failed" || payment.status === "expired") {
    return {
      success: true,
      paymentStatus: payment.status,
      paymentId: payment.id,
      orderId: payment.order_id,
      transactionId: payment.provider_transaction_id,
      alreadyProcessed: true,
    };
  }

  if (payment.status !== "pending") {
    return { success: false, code: "PAYMENT_STATE_CONFLICT" };
  }

  const initialProgress = getPaymentProgress(
    payment.order_id,
    payment.total_amount_paisa
  );

  if (
    !Number.isSafeInteger(payment.amount_paisa) ||
    payment.amount_paisa <= 0 ||
    payment.amount_paisa !== initialProgress.nextPaymentAmountPaisa ||
    payment.currency !== "NPR"
  ) {
    return { success: false, code: "PAYMENT_AMOUNT_INVALID" };
  }

  if (payment.order_status === "cancelled") {
    return { success: false, code: "ORDER_CANCELLED" };
  }

  if (payment.order_payment_status === "paid") {
    return { success: false, code: "ORDER_ALREADY_PAID" };
  }

  // Contact Fonepay outside the database transaction.
  const providerResult = await checkFonepayStatus(
    payment.provider_reference
  );

  if (providerResult.paymentStatus === "pending") {
    return {
      success: true,
      paymentStatus: "pending",
      paymentId: payment.id,
      orderId: payment.order_id,
      transactionId: null,
    };
  }

  // Fonepay says failed, but terminality is not confirmed.
  // Keep our payment pending and verify again later.
  if (providerResult.paymentStatus === "failed") {
    return {
      success: true,
      paymentStatus: "pending",
      paymentId: payment.id,
      orderId: payment.order_id,
      transactionId: null,
      verificationRequired: true,
    };
  }

  // Confirm payment and update order progress atomically.
  const transaction = db.transaction(() => {
    const current = db.prepare(`
      SELECT
        p.status,
        p.amount_paisa,
        p.currency,
        p.provider_transaction_id,
        o.total_amount_paisa,
        o.payment_status AS order_payment_status,
        o.status AS order_status
      FROM payments p
      JOIN orders o ON o.id = p.order_id
      WHERE p.id = ? AND o.customer_id = ?
    `).get(payment.id, customerId) as
      | {
          status: string;
          amount_paisa: number;
          currency: string;
          provider_transaction_id: string | null;
          total_amount_paisa: number;
          order_payment_status: string;
          order_status: string;
        }
      | undefined;

    if (!current) {
      return { success: false, code: "PAYMENT_NOT_FOUND" } as const;
    }

    // Another request may have confirmed this payment first.
    if (current.status === "successful") {
      return {
        success: true,
        paymentStatus: "successful",
        paymentId: payment.id,
        orderId: payment.order_id,
        transactionId: current.provider_transaction_id,
        alreadyProcessed: true,
      } as const;
    }

    if (current.status === "expired") {
      return {
        success: true,
        paymentStatus: "expired",
        paymentId: payment.id,
        orderId: payment.order_id,
        transactionId: null,
        alreadyProcessed: true,
      } as const;
    }

    if (current.status !== "pending") {
      return { success: false, code: "PAYMENT_STATE_CONFLICT" } as const;
    }

    if (current.order_status === "cancelled") {
      return { success: false, code: "ORDER_CANCELLED" } as const;
    }

    if (current.order_payment_status === "paid") {
      return { success: false, code: "ORDER_ALREADY_PAID" } as const;
    }

    // Recalculate inside the transaction to avoid stale payment amounts.
    const currentProgress = getPaymentProgress(
      payment.order_id,
      current.total_amount_paisa
    );

    if (
      !Number.isSafeInteger(current.amount_paisa) ||
      current.amount_paisa <= 0 ||
      current.amount_paisa !== currentProgress.nextPaymentAmountPaisa ||
      current.currency !== "NPR"
    ) {
      return { success: false, code: "PAYMENT_AMOUNT_INVALID" } as const;
    }

    if (providerResult.paymentStatus === "expired") {
      db.prepare(`
        UPDATE payments
        SET status = 'expired',
            failure_reason = 'Fonepay confirmed expiry'
        WHERE id = ? AND status = 'pending'
      `).run(payment.id);

      const progress = getPaymentProgress(
        payment.order_id,
        current.total_amount_paisa
      );

      db.prepare(`
        UPDATE orders
        SET payment_status = ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(
        getOrderPaymentStatus(
          progress.totalAmountPaisa,
          progress.amountPaidPaisa
        ),
        payment.order_id
      );

      return {
        success: true,
        paymentStatus: "expired",
        paymentId: payment.id,
        orderId: payment.order_id,
        transactionId: null,
      } as const;
    }

    if (!providerResult.transactionId) {
      return { success: false, code: "PAYMENT_STATE_CONFLICT" } as const;
    }

    const paymentUpdate = db.prepare(`
      UPDATE payments
      SET
        status = 'successful',
        provider_transaction_id = ?,
        confirmed_at = CURRENT_TIMESTAMP,
        failure_reason = NULL
      WHERE id = ? AND status = 'pending'
    `).run(providerResult.transactionId, payment.id);

    if (paymentUpdate.changes !== 1) {
      throw new Error("PAYMENT_STATE_CONFLICT");
    }

    // Recalculate after marking this payment successful.
    const updatedProgress = getPaymentProgress(
      payment.order_id,
      current.total_amount_paisa
    );

    const orderUpdate = db.prepare(`
      UPDATE orders
      SET payment_status = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      getOrderPaymentStatus(
        updatedProgress.totalAmountPaisa,
        updatedProgress.amountPaidPaisa
      ),
      payment.order_id
    );

    if (orderUpdate.changes !== 1) {
      throw new Error("PAYMENT_STATE_CONFLICT");
    }

    return {
      success: true,
      paymentStatus: "successful",
      paymentId: payment.id,
      orderId: payment.order_id,
      transactionId: providerResult.transactionId,
    } as const;
  });

  let result: ReturnType<typeof transaction>;

  try {
    result = transaction.immediate();
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "PAYMENT_STATE_CONFLICT"
    ) {
      return {
        success: false,
        code: "PAYMENT_STATE_CONFLICT",
      };
    }

    throw error;
  }

  // IMPORTANT:
  // The payment transaction has committed before we reserve stock.
  // A reservation failure must never undo a confirmed payment.
  if (result.success && result.paymentStatus === "successful") {
    try {
      const reservation = reserveOrderInventory(payment.order_id);

      if (!reservation.success) {
        console.warn("[Payment confirmed but inventory was not reserved]", {
          orderId: payment.order_id,
          code: reservation.code,
        });
      }
    } catch (inventoryError) {
      console.error(
        "[Payment confirmed but inventory reservation failed]",
        {
          orderId: payment.order_id,
          error:
            inventoryError instanceof Error
              ? inventoryError.message
              : "Unknown error",
        }
      );
    }
  }

  return result;
}



let lastReconciledPaymentId = 0;
let reconcilingFonepay = false;


// Check one pending attempt per tick, even if the customer closes checkout.
export async function reconcilePendingFonepayPayment() {
  if (reconcilingFonepay || !getFonepayConfig()) return;

  reconcilingFonepay = true;

  try {
    const next = db.prepare(`
      SELECT p.id, o.customer_id
      FROM payments p
      JOIN orders o ON o.id = p.order_id
      WHERE p.provider = 'fonepay'
        AND p.status = 'pending'
        AND p.initiated_at <= datetime('now', '-1 minute')
        AND o.payment_status IN ('pending', 'partially_paid')
        AND o.status <> 'cancelled'
      ORDER BY
        CASE WHEN p.id > ? THEN 0 ELSE 1 END,
        p.id
      LIMIT 1
    `).get(lastReconciledPaymentId) as
      | { id: number; customer_id: number }
      | undefined;

    if (!next) return;

    lastReconciledPaymentId = next.id;

    await checkFonepayPaymentStatus(next.id, next.customer_id);
  } catch (error) {
    console.warn(
      "[Fonepay] Pending payment could not be verified.",
      error instanceof Error ? error.message : "Unknown error"
    );
  } finally {
    reconcilingFonepay = false;
  }
}



// Simulate a payment for development purposes only.
type SimulationResult =
  | {
      success: true;
      payment: object;
      order_payment_status: string;
    }
  | {
      success: false;
      code:
        | "PAYMENT_NOT_FOUND"
        | "PAYMENT_NOT_PENDING"
        | "NOT_SIMULATOR_PAYMENT"
        | "ORDER_ALREADY_PAID"
        | "ORDER_CANCELLED"
        | "PAYMENT_AMOUNT_MISMATCH";
    };


export function simulatePayment(
  paymentId: number,
  customerId: number,
  outcome: SimulationOutcome
): SimulationResult {

  let orderId: number | null = null;

  const transaction = db.transaction(() => {
    const payment = db.prepare(`
      SELECT
        p.id,
        p.order_id,
        p.provider,
        p.amount_paisa,
        p.currency,
        p.status,
        o.customer_id,
        o.total_amount_paisa,
        o.payment_status,
        o.status AS order_status
      FROM payments p
      JOIN orders o ON o.id = p.order_id
      WHERE p.id = ? AND o.customer_id = ?
    `).get(paymentId, customerId) as
      | {
          id: number;
          order_id: number;
          provider: string;
          amount_paisa: number;
          currency: string;
          status: string;
          customer_id: number;
          total_amount_paisa: number;
          payment_status: string;
          order_status: string;
        }
      | undefined;

    if (!payment) {
      return { success: false, code: "PAYMENT_NOT_FOUND" } as const;
    }

    orderId = payment.order_id;

    if (payment.provider !== "development_simulator") {
      return { success: false, code: "NOT_SIMULATOR_PAYMENT" } as const;
    }

    if (payment.status !== "pending") {
      return { success: false, code: "PAYMENT_NOT_PENDING" } as const;
    }

    if (payment.payment_status === "paid") {
      return { success: false, code: "ORDER_ALREADY_PAID" } as const;
    }

    if (payment.order_status === "cancelled") {
      return { success: false, code: "ORDER_CANCELLED" } as const;
    }

    // Check the amount expected at this stage of the order.
    const progress = getPaymentProgress(
      payment.order_id,
      payment.total_amount_paisa
    );

    if (
      payment.currency !== "NPR" ||
      !Number.isSafeInteger(payment.amount_paisa) ||
      payment.amount_paisa !== progress.nextPaymentAmountPaisa
    ) {
      return {
        success: false,
        code: "PAYMENT_AMOUNT_MISMATCH",
      } as const;
    }

    const providerTransactionId =
      outcome === "successful"
        ? `SIM-${randomBytes(12).toString("hex").toUpperCase()}`
        : null;

    const failureReason =
      outcome === "failed"
        ? "Development simulator: test failure"
        : outcome === "expired"
          ? "Development simulator: test expiry"
          : null;

    const updatePayment = db.prepare(`
      UPDATE payments
      SET
        status = ?,
        provider_transaction_id = ?,
        confirmed_at = CASE
          WHEN ? = 'successful' THEN CURRENT_TIMESTAMP
          ELSE NULL
        END,
        failure_reason = ?
      WHERE id = ? AND status = 'pending'
    `).run(
      outcome,
      providerTransactionId,
      outcome,
      failureReason,
      payment.id
    );

    if (updatePayment.changes !== 1) {
      return {
        success: false,
        code: "PAYMENT_NOT_PENDING",
      } as const;
    }

    // Recalculate from all successful payments.
    // Failed and expired attempts do not count toward the order total.
    const updatedProgress = getPaymentProgress(
      payment.order_id,
      payment.total_amount_paisa
    );

    const orderPaymentStatus = getOrderPaymentStatus(
      updatedProgress.totalAmountPaisa,
      updatedProgress.amountPaidPaisa
    );

    const orderUpdate = db.prepare(`
      UPDATE orders
      SET payment_status = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(orderPaymentStatus, payment.order_id);

    if (orderUpdate.changes !== 1) {
      throw new Error("PAYMENT_STATE_CONFLICT");
    }

    const updatedPayment = db.prepare(`
      SELECT
        id,
        order_id,
        provider,
        payment_method,
        amount_paisa,
        currency,
        status,
        provider_reference,
        provider_transaction_id,
        initiated_at,
        confirmed_at,
        failure_reason
      FROM payments
      WHERE id = ?
    `).get(payment.id);

    return {
      success: true,
      payment: updatedPayment as object,
      order_payment_status: orderPaymentStatus,
    } as const;
  });

  // First commit the payment result and order payment status.
  const result = transaction.immediate();

  // Then reserve stock separately.
  // A stock failure must not roll back a successful payment.
  if (result.success && outcome === "successful" && orderId !== null) {
    try {
      const reservation = reserveOrderInventory(orderId);

      if (!reservation.success) {
        console.warn(
          "[Simulated payment confirmed but stock was not reserved]",
          {
            orderId,
            code: reservation.code,
          }
        );
      }
    } catch (inventoryError) {
      console.error(
        "[Simulated payment confirmed but inventory reservation failed]",
        {
          orderId,
          error:
            inventoryError instanceof Error
              ? inventoryError.message
              : "Unknown error",
        }
      );
    }
  }

  return result;
}


// Get the most recent 100 payments for admin view.
export function getAdminPayments() {
  return db.prepare(`
    SELECT
      p.id,
      p.order_id,
      o.order_number,
      c.name AS customer_name,
      c.email AS customer_email,

      p.provider,
      p.payment_method,
      p.amount_paisa,
      p.currency,
      p.status,
      p.provider_reference,
      p.provider_transaction_id,
      p.initiated_at,
      p.confirmed_at,
      p.failure_reason,

      o.total_amount_paisa,
      o.payment_status AS order_payment_status,

      COALESCE((
        SELECT SUM(successful.amount_paisa)
        FROM payments successful
        WHERE successful.order_id = o.id
          AND successful.status = 'successful'
      ), 0) AS amount_paid_paisa,

      MAX(
        o.total_amount_paisa - COALESCE((
          SELECT SUM(successful.amount_paisa)
          FROM payments successful
          WHERE successful.order_id = o.id
            AND successful.status = 'successful'
        ), 0),
        0
      ) AS remaining_amount_paisa,

      -- Safe QR diagnostics; never return the QR payload itself.
      p.qr_status,
      CASE
        WHEN p.qr_message IS NOT NULL
          AND length(trim(p.qr_message)) > 0
        THEN 1
        ELSE 0
      END AS has_qr_message,
      p.qr_error_code,
      p.qr_attempted_at,
      p.qr_created_at,
      p.qr_error_at

    FROM payments p
    JOIN orders o ON o.id = p.order_id
    JOIN customers c ON c.id = o.customer_id
    ORDER BY p.created_at DESC, p.id DESC
    LIMIT 100
  `).all();
}



// Return payment history belonging to the authenticated customer.
export function getCustomerPayments(customerId: number) {
  return db.prepare(`
    SELECT
      p.id,
      p.order_id,
      o.order_number,

      p.provider,
      p.payment_method,
      p.amount_paisa,
      p.currency,
      p.status,
      p.provider_reference,
      p.provider_transaction_id,
      p.initiated_at,
      p.confirmed_at,

      o.total_amount_paisa,
      o.payment_status AS order_payment_status,

      COALESCE((
        SELECT SUM(successful.amount_paisa)
        FROM payments successful
        WHERE successful.order_id = o.id
          AND successful.status = 'successful'
      ), 0) AS amount_paid_paisa,

      MAX(
        o.total_amount_paisa - COALESCE((
          SELECT SUM(successful.amount_paisa)
          FROM payments successful
          WHERE successful.order_id = o.id
            AND successful.status = 'successful'
        ), 0),
        0
      ) AS remaining_amount_paisa,

      -- Safe QR diagnostics; do not expose the actual QR payload.
      p.qr_status,
      CASE
        WHEN p.qr_message IS NOT NULL
          AND length(trim(p.qr_message)) > 0
        THEN 1
        ELSE 0
      END AS has_qr_message,
      p.qr_error_code,
      p.qr_attempted_at,
      p.qr_created_at,
      p.qr_error_at

    FROM payments p
    JOIN orders o ON o.id = p.order_id
    WHERE o.customer_id = ?
    ORDER BY p.created_at DESC, p.id DESC
  `).all(customerId);
}



type CustomerPaymentQrResult =
  | {
      success: true;
      payment: {
        id: number;
        order_id: number;
        order_number: string;
        amount_paisa: number;
        currency: string;
        status: string;
        qr_message: string;
      };
    }
  | {
      success: false;
      code:
        | "PAYMENT_NOT_FOUND"
        | "PAYMENT_PROVIDER_INVALID"
        | "PAYMENT_QR_NOT_AVAILABLE";
    };

export function getCustomerPaymentQr(
  paymentId: number,
  customerId: number
): CustomerPaymentQrResult {
  const payment = db.prepare(`
    SELECT
      p.id,
      p.order_id,
      o.order_number,
      p.provider,
      p.amount_paisa,
      p.currency,
      p.status,
      p.qr_status,
      p.qr_message
    FROM payments p
    JOIN orders o ON o.id = p.order_id
    WHERE p.id = ? AND o.customer_id = ?
  `).get(paymentId, customerId) as
    | {
        id: number;
        order_id: number;
        order_number: string;
        provider: string;
        amount_paisa: number;
        currency: string;
        status: string;
        qr_status: string | null;
        qr_message: string | null;
      }
    | undefined;

  if (!payment) {
    return { success: false, code: "PAYMENT_NOT_FOUND" };
  }

  if (payment.provider !== "fonepay") {
    return { success: false, code: "PAYMENT_PROVIDER_INVALID" };
  }

  // Only return an existing QR for a pending payment.
  if (
    payment.status !== "pending" ||
    payment.qr_status !== "created" ||
    !payment.qr_message?.trim()
  ) {
    return { success: false, code: "PAYMENT_QR_NOT_AVAILABLE" };
  }

  return {
    success: true,
    payment: {
      id: payment.id,
      order_id: payment.order_id,
      order_number: payment.order_number,
      amount_paisa: payment.amount_paisa,
      currency: payment.currency,
      status: payment.status,
      qr_message: payment.qr_message,
    },
  };
}
