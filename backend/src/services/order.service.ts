import { db } from "../database/connection.js";
import { randomBytes } from "node:crypto";
import type { CreateOrderInput } from "../validators/order-create.validator.js";

// Get all orders for Admin.
export function getOrders() {
  return db.prepare(`
    SELECT
      o.*,
      c.name AS customer_name,
      c.company_name,
      c.email AS customer_email,
      c.phone AS customer_phone
    FROM orders o
    INNER JOIN customers c ON c.id = o.customer_id
    ORDER BY o.created_at DESC, o.id DESC
  `).all();
}

// Get one order for Admin.
export function getOrderById(id: number) {
  const order = db.prepare(`
    SELECT
      o.*,
      c.name AS customer_name,
      c.company_name,
      c.email AS customer_email,
      c.phone AS customer_phone
    FROM orders o
    INNER JOIN customers c ON c.id = o.customer_id
    WHERE o.id = ?
  `).get(id);

  if (!order) {
    return null;
  }

  const items = db.prepare(`
    SELECT *
    FROM order_items
    WHERE order_id = ?
    ORDER BY id ASC
  `).all(id);

  return { ...order as object, items };
}

// Get orders belonging only to the logged-in customer.
export function getMyOrders(customerId: number) {
  return db.prepare(`
    SELECT *
    FROM orders
    WHERE customer_id = ?
    ORDER BY created_at DESC, id DESC
  `).all(customerId);
}

// Get one order belonging only to the logged-in customer.
export function getMyOrderById(id: number, customerId: number) {
  const order = db.prepare(`
    SELECT *
    FROM orders
    WHERE id = ? AND customer_id = ?
  `).get(id, customerId);

  if (!order) {
    return null;
  }

  const items = db.prepare(`
    SELECT *
    FROM order_items
    WHERE order_id = ?
    ORDER BY id ASC
  `).all(id);

  return { ...order as object, items };
}

export function updateOrderStatus(
  id: number,
  status: "confirmed" | "processing" | "completed" | "cancelled"
) {
  const transaction = db.transaction(() => {
    const order = db.prepare(`SELECT id, status, payment_status, fulfillment_status FROM orders
      WHERE id = ?
    `).get(id) as {
      id: number;
      status: string;
      payment_status: string;
      fulfillment_status: string;
    } | undefined;

    if (!order) {
      return "NOT_FOUND" as const;
    }

    const allowedTransitions: Record<string, string[]> = {
      confirmed: ["processing", "cancelled"],
      processing: ["completed", "cancelled"],
      completed: [],
      cancelled: [],
    };

    if (!allowedTransitions[order.status]?.includes(status)) {
      return "INVALID_TRANSITION" as const;
    }

    // Do not cancel orders with pending or completed payment activity
    // A separate cancellation/refund workflow is needed for those orders
    if (status === "cancelled" && order.payment_status !== "unpaid") {
      return "INVALID_TRANSITION" as const;
    }

    // An order cannot be completed until all ordered machines are delivered
    if (
      status === "completed" &&
      order.fulfillment_status !== "delivered"
    ) {
      return "INVALID_TRANSITION" as const;
    }

    // Never cancel an order that still has actively reserved machines
    if (status === "cancelled") {
      const activeReservations = db.prepare(`
        SELECT COUNT(*) AS count
        FROM inventory_reservations
        WHERE order_id = ? AND status = 'active'
      `).get(id) as { count: number };

      if (activeReservations.count > 0) {
        return "INVALID_TRANSITION" as const;
      }
    }

    db.prepare(`UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(status, id);

    return "UPDATED" as const;
  });

  const result = transaction();

  if (result !== "UPDATED") {
    return result;
  }

  return getOrderById(id);
}


export class OrderServiceError extends Error {
  constructor(
    public code:
      | "QUOTATION_NOT_FOUND"
      | "QUOTATION_NOT_ACCEPTED"
      | "ITEM_NOT_IN_QUOTATION"
      | "QUANTITY_EXCEEDED"
      | "INVALID_AMOUNT"
      | "INVALID_ALLOCATION",
    message: string
  ) {
    super(message);
    this.name = "OrderServiceError";
  }
}

function generateOrderNumber(): string {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = randomBytes(4).toString("hex").toUpperCase();

  return `ORD-${date}-${suffix}`;
}

// Round an integer amount multiplied by a ratio without
// losing precision from large JavaScript number multiplication.
function calculateProportionalAmount(
  amount: number,
  weight: number,
  totalWeight: number
): number {
  if (totalWeight <= 0) return 0;

  const numerator =
    BigInt(amount) * BigInt(weight);

  const denominator = BigInt(totalWeight);

  const rounded =
    (numerator + denominator / 2n) / denominator;

  const result = Number(rounded);

  if (!Number.isSafeInteger(result)) {
    throw new OrderServiceError(
      "INVALID_AMOUNT",
      "Calculated order amount is too large"
    );
  }

  return result;
}

// Get the remaining quantities for an accepted quotation.
export function getQuotationRemainingItems(quotationId: number) {
  const quotation = db.prepare(`
    SELECT
      q.id,
      q.quotation_number,
      q.status,
      q.subtotal_paisa,
      q.discount_paisa,
      q.tax_amount_paisa,
      q.total_amount_paisa,
      e.customer_id,
      c.name AS customer_name,
      c.company_name
    FROM quotations q
    INNER JOIN enquiries e ON e.id = q.enquiry_id
    INNER JOIN customers c ON c.id = e.customer_id
    WHERE q.id = ?
  `).get(quotationId) as {
    id: number;
    quotation_number: string;
    status: string;
    subtotal_paisa: number;
    discount_paisa: number;
    tax_amount_paisa: number;
    total_amount_paisa: number;
    customer_id: number;
    customer_name: string;
    company_name: string | null;
  } | undefined;

  if (!quotation) {
    throw new OrderServiceError(
      "QUOTATION_NOT_FOUND",
      "Quotation not found"
    );
  }

  if (quotation.status !== "accepted") {
    throw new OrderServiceError(
      "QUOTATION_NOT_ACCEPTED",
      "Orders can only be created from accepted quotations"
    );
  }

  const items = db.prepare(`
    SELECT
      qi.id AS quotation_item_id,
      qi.machine_model_id,
      qi.description,
      qi.quantity AS quoted_quantity,
      qi.unit_price_paisa,
      qi.line_total_paisa,
      mm.name AS current_machine_name,
      mm.model_number,

      COALESCE((
        SELECT SUM(oi.quantity)
        FROM order_items oi
        INNER JOIN orders o ON o.id = oi.order_id
        WHERE oi.quotation_item_id = qi.id
          AND o.quotation_id = qi.quotation_id
          AND o.status <> 'cancelled'
      ), 0) AS ordered_quantity

    FROM quotation_items qi
    INNER JOIN machine_models mm
      ON mm.id = qi.machine_model_id

    WHERE qi.quotation_id = ?
    ORDER BY qi.id ASC
  `).all(quotationId) as Array<{
    quotation_item_id: number;
    machine_model_id: number;
    description: string;
    quoted_quantity: number;
    unit_price_paisa: number;
    line_total_paisa: number;
    current_machine_name: string;
    model_number: string;
    ordered_quantity: number;
  }>;

  return {
    quotation,
    items: items.map((item) => ({
      ...item,
      remaining_quantity:
        item.quoted_quantity - item.ordered_quantity,
    })),
  };
}

// Create one order from selected remaining quotation quantities.
export function createOrder(input: CreateOrderInput) {
  const createTransaction = db.transaction(() => {
    const quotation = db.prepare(`
      SELECT
        q.id,
        q.status,
        q.subtotal_paisa,
        q.discount_paisa,
        q.tax_amount_paisa,
        e.customer_id
      FROM quotations q
      INNER JOIN enquiries e ON e.id = q.enquiry_id
      WHERE q.id = ?
    `).get(input.quotation_id) as {
      id: number;
      status: string;
      subtotal_paisa: number;
      discount_paisa: number;
      tax_amount_paisa: number;
      customer_id: number;
    } | undefined;

    if (!quotation) {
      throw new OrderServiceError(
        "QUOTATION_NOT_FOUND",
        "Quotation not found"
      );
    }

    if (quotation.status !== "accepted") {
      throw new OrderServiceError(
        "QUOTATION_NOT_ACCEPTED",
        "Only accepted quotations can be converted into orders"
      );
    }

    const getItem = db.prepare(`
      SELECT
        id,
        quotation_id,
        machine_model_id,
        description,
        quantity,
        unit_price_paisa,
        line_total_paisa
      FROM quotation_items
      WHERE id = ? AND quotation_id = ?
    `);

    const getOrderedQuantity = db.prepare(`
      SELECT COALESCE(SUM(oi.quantity), 0) AS ordered_quantity
      FROM order_items oi
      INNER JOIN orders o ON o.id = oi.order_id
      WHERE oi.quotation_item_id = ?
        AND o.quotation_id = ?
        AND o.status <> 'cancelled'
    `);

    let subtotalPaisa = 0;
    let selectedQuantity = 0;

    const preparedItems: Array<{
      quotation_item_id: number;
      machine_model_id: number;
      description: string;
      quantity: number;
      unit_price_paisa: number;
      line_total_paisa: number;
    }> = [];

    for (const selected of input.items) {
      const item = getItem.get(
        selected.quotation_item_id,
        input.quotation_id
      ) as {
        id: number;
        quotation_id: number;
        machine_model_id: number;
        description: string;
        quantity: number;
        unit_price_paisa: number;
        line_total_paisa: number;
      } | undefined;

      if (!item) {
        throw new OrderServiceError(
          "ITEM_NOT_IN_QUOTATION",
          "A selected item does not belong to this quotation"
        );
      }

      const ordered = getOrderedQuantity.get(
        item.id,
        input.quotation_id
      ) as { ordered_quantity: number };

      const remaining =
        item.quantity - ordered.ordered_quantity;

      if (selected.quantity > remaining) {
        throw new OrderServiceError(
          "QUANTITY_EXCEEDED",
          `Only ${remaining} units remain for quotation item ${item.id}`
        );
      }

      const lineTotal =
        selected.quantity * item.unit_price_paisa;

      if (!Number.isSafeInteger(lineTotal)) {
        throw new OrderServiceError(
          "INVALID_AMOUNT",
          "An order item amount is too large"
        );
      }

      subtotalPaisa += lineTotal;
      selectedQuantity += selected.quantity;

      if (
        !Number.isSafeInteger(subtotalPaisa) ||
        !Number.isSafeInteger(selectedQuantity)
      ) {
        throw new OrderServiceError(
          "INVALID_AMOUNT",
          "Order totals are too large"
        );
      }

      preparedItems.push({
        quotation_item_id: item.id,
        machine_model_id: item.machine_model_id,
        description: item.description,
        quantity: selected.quantity,
        unit_price_paisa: item.unit_price_paisa,
        line_total_paisa: lineTotal,
      });
    }

    // Get totals already allocated to non-cancelled orders.
    const activeTotals = db.prepare(`
      SELECT
        COALESCE(SUM(subtotal_paisa), 0) AS subtotal,
        COALESCE(SUM(discount_paisa), 0) AS discount,
        COALESCE(SUM(tax_amount_paisa), 0) AS tax
      FROM orders
      WHERE quotation_id = ?
        AND status <> 'cancelled'
    `).get(input.quotation_id) as {
      subtotal: number;
      discount: number;
      tax: number;
    };

    const activeQuantities = db.prepare(`
      SELECT COALESCE(SUM(oi.quantity), 0) AS quantity
      FROM order_items oi
      INNER JOIN orders o ON o.id = oi.order_id
      WHERE o.quotation_id = ?
        AND o.status <> 'cancelled'
    `).get(input.quotation_id) as {
      quantity: number;
    };

    const totalQuotedQuantityResult = db.prepare(`
      SELECT COALESCE(SUM(quantity), 0) AS quantity
      FROM quotation_items
      WHERE quotation_id = ?
    `).get(input.quotation_id) as {
      quantity: number;
    };

    // Allocate discount and tax proportionally.
    // If the quotation has zero subtotal, use quantity as the
    // allocation weight so that zero-priced items still work.
    const usesQuantityWeight =
      quotation.subtotal_paisa === 0;

    const totalWeight = usesQuantityWeight
      ? totalQuotedQuantityResult.quantity
      : quotation.subtotal_paisa;

    const previousWeight = usesQuantityWeight
      ? activeQuantities.quantity
      : activeTotals.subtotal;

    const newWeight = usesQuantityWeight
      ? selectedQuantity
      : subtotalPaisa;

    const cumulativeWeight = previousWeight + newWeight;

    const discountPaisa =
      calculateProportionalAmount(
        quotation.discount_paisa,
        cumulativeWeight,
        totalWeight
      ) - activeTotals.discount;

    const taxAmountPaisa =
      calculateProportionalAmount(
        quotation.tax_amount_paisa,
        cumulativeWeight,
        totalWeight
      ) - activeTotals.tax;

    if (
      discountPaisa < 0 ||
      discountPaisa > subtotalPaisa ||
      taxAmountPaisa < 0
    ) {
      throw new OrderServiceError(
        "INVALID_ALLOCATION",
        "Discount or tax allocation could not be calculated safely"
      );
    }

    const totalAmountPaisa =
      subtotalPaisa - discountPaisa + taxAmountPaisa;

    if (!Number.isSafeInteger(totalAmountPaisa)) {
      throw new OrderServiceError(
        "INVALID_AMOUNT",
        "Order total is too large"
      );
    }

    const orderNumber = generateOrderNumber();

    const orderResult = db.prepare(`
      INSERT INTO orders (
        customer_id,
        quotation_id,
        order_number,
        subtotal_paisa,
        discount_paisa,
        tax_amount_paisa,
        total_amount_paisa
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      quotation.customer_id,
      input.quotation_id,
      orderNumber,
      subtotalPaisa,
      discountPaisa,
      taxAmountPaisa,
      totalAmountPaisa
    );

    const orderId = Number(orderResult.lastInsertRowid);

    const insertItem = db.prepare(`
      INSERT INTO order_items (
        order_id,
        quotation_item_id,
        machine_model_id,
        description,
        quantity,
        unit_price_paisa,
        line_total_paisa
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    for (const item of preparedItems) {
      insertItem.run(
        orderId,
        item.quotation_item_id,
        item.machine_model_id,
        item.description,
        item.quantity,
        item.unit_price_paisa,
        item.line_total_paisa
      );
    }

    return orderId;
  });

  const orderId = createTransaction();

  return getOrderById(Number(orderId));
}
