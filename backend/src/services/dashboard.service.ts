
import { db } from "../database/connection.js";

function getStatusCounts(sql: string) {
  return db.prepare(sql).all() as Array<{
    status: string;
    count: number;
  }>;
}

export function getAdminDashboard() {
  // Main business totals
  const summary = db.prepare(`
    SELECT
      (SELECT COUNT(*) FROM customers) AS total_customers,
      (SELECT COUNT(*) FROM enquiries) AS total_enquiries,
      (SELECT COUNT(*) FROM quotations) AS total_quotations,
      (SELECT COUNT(*) FROM orders) AS total_orders
  `).get() as {
    total_customers: number;
    total_enquiries: number;
    total_quotations: number;
    total_orders: number;
  };

  // Include the current month and previous five months,
  // even when a month has no orders.
  const monthlyOrders = db.prepare(`
    WITH RECURSIVE months(month_start) AS (
      SELECT date('now', 'start of month', '-5 months')

      UNION ALL

      SELECT date(month_start, '+1 month')
      FROM months
      WHERE month_start < date('now', 'start of month')
    )
    SELECT
      strftime('%Y-%m', months.month_start) AS month,
      strftime('%b %Y', months.month_start) AS label,
      COUNT(o.id) AS count
    FROM months
    LEFT JOIN orders o
      ON strftime('%Y-%m', o.created_at) =
         strftime('%Y-%m', months.month_start)
    GROUP BY months.month_start
    ORDER BY months.month_start ASC
  `).all() as Array<{
    month: string;
    label: string;
    count: number;
  }>;

  // Order status distribution
  const orderStatuses = getStatusCounts(`
    SELECT status, COUNT(*) AS count
    FROM orders
    GROUP BY status
  `);

  // Enquiry status distribution
  const enquiryStatuses = getStatusCounts(`
    SELECT status, COUNT(*) AS count
    FROM enquiries
    GROUP BY status
  `);

  // Quotation status distribution
  const quotationStatuses = getStatusCounts(`
    SELECT status, COUNT(*) AS count
    FROM quotations
    GROUP BY status
  `);

  // Inventory status distribution
  const inventoryStatuses = getStatusCounts(`
    SELECT status, COUNT(*) AS count
    FROM machine_inventory
    GROUP BY status
  `);

  // Pending work that needs admin attention
  const pendingTasks = db.prepare(`
    SELECT
      (
        SELECT COUNT(*)
        FROM enquiries
        WHERE status IN ('new', 'reviewing')
      ) AS enquiries_to_review,

      (
        SELECT COUNT(*)
        FROM quotations
        WHERE status = 'sent'
      ) AS quotations_awaiting_response,

      (
        SELECT COUNT(*)
        FROM orders
        WHERE payment_status IN ('unpaid', 'pending')
          AND status <> 'cancelled'
      ) AS orders_awaiting_payment,

      (
        SELECT COUNT(*)
        FROM orders
        WHERE payment_status = 'paid'
          AND fulfillment_status = 'awaiting_stock'
          AND status <> 'cancelled'
      ) AS paid_orders_awaiting_stock
  `).get() as {
    enquiries_to_review: number;
    quotations_awaiting_response: number;
    orders_awaiting_payment: number;
    paid_orders_awaiting_stock: number;
  };

  // Latest five orders
  const recentOrders = db.prepare(`
    SELECT
      o.id,
      o.order_number,
      o.status,
      o.payment_status,
      o.fulfillment_status,
      o.total_amount_paisa,
      o.created_at,
      c.name AS customer_name,
      c.company_name
    FROM orders o
    INNER JOIN customers c ON c.id = o.customer_id
    ORDER BY o.created_at DESC, o.id DESC
    LIMIT 5
  `).all();

  return {
    summary,
    monthly_orders: monthlyOrders,
    order_statuses: orderStatuses,
    enquiry_statuses: enquiryStatuses,
    quotation_statuses: quotationStatuses,
    inventory_statuses: inventoryStatuses,
    pending_tasks: pendingTasks,
    recent_orders: recentOrders,
  };
}
