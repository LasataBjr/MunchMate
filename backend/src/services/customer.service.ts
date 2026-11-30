import { db } from "../database/connection.js";
import type { UpdateCustomerProfileInput } from "../validators/customer.validator.js";

export function getCustomerProfile(customerId: number) {
  return db.prepare(`
    SELECT
      id,
      customer_type,
      name,
      company_name,
      email,
      phone,
      created_at,
      updated_at
    FROM customers
    WHERE id = ?
  `).get(customerId);
}

export function updateCustomerProfile(
  customerId: number,
  userId: number,
  data: UpdateCustomerProfileInput
) {
  const updateProfile = db.transaction(() => {
    const customerResult = db.prepare(`
      UPDATE customers
      SET
        name = ?,
        email = ?,
        phone = ?,
        company_name = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      data.name,
      data.email,
      data.phone,
      data.company_name,
      customerId
    );

    if (customerResult.changes !== 1) {
      throw new Error("CUSTOMER_NOT_FOUND");
    }

    const userResult = db.prepare(`
      UPDATE users
      SET
        name = ?,
        email = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND customer_id = ?
    `).run(
      data.name,
      data.email,
      userId,
      customerId
    );

    if (userResult.changes !== 1) {
      throw new Error("USER_NOT_LINKED");
    }
  });

  updateProfile();
}

export interface AdminCustomer {
  id: number;
  user_id: number | null;
  customer_type: "individual" | "company";
  name: string;
  company_name: string | null;
  email: string;
  phone: string | null;
  account_is_active: number | null;
  created_at: string;
  updated_at: string;
}

export interface CustomerAddress {
  id: number;
  address_type: string;
  address_line: string;
  city: string;
  district: string | null;
  province: string | null;
  country: string;
  created_at: string;
}

export interface CustomerEnquirySummary {
  id: number;
  enquiry_number: string;
  status: string;
  created_at: string;
}

export interface CustomerQuotationSummary {
  id: number;
  enquiry_id: number;
  quotation_number: string;
  version_number: number;
  status: string;
  total_amount_paisa: number;
  created_at: string;
}

export interface CustomerOrderSummary {
  id: number;
  order_number: string;
  total_amount_paisa: number;
  status: string;
  payment_status: string;
  fulfillment_status: string;
  created_at: string;
}

export interface CustomerDeliverySummary {
  id: number;
  order_id: number;
  order_number: string;
  delivery_number: string;
  status: string;
  scheduled_at: string | null;
  tracking_reference: string | null;
  delivered_at: string | null;
  created_at: string;
}

export interface AdminCustomerDetails extends AdminCustomer {
  addresses: CustomerAddress[];

  activity: {
    total_enquiries: number;
    total_quotations: number;
    total_orders: number;
    total_deliveries: number;
  };

  enquiries: CustomerEnquirySummary[];
  quotations: CustomerQuotationSummary[];
  orders: CustomerOrderSummary[];
  deliveries: CustomerDeliverySummary[];
}

// Admin: retrieve all customers and their linked account status
// LEFT JOIN since Some customer records might not have a linked login account
export function getAllAdminCustomers(): AdminCustomer[] {
  return db.prepare(`
    SELECT
      c.id,
      u.id AS user_id,
      c.customer_type,
      c.name,
      c.company_name,
      c.email,
      c.phone,
      u.is_active AS account_is_active,
      c.created_at,
      c.updated_at
    FROM customers AS c
    LEFT JOIN users AS u
      ON u.customer_id = c.id
    ORDER BY c.created_at DESC
  `).all() as AdminCustomer[];
}

// Admin: retrieve one customer and their addresses
export function getAdminCustomerById(
  customerId: number,
): AdminCustomerDetails | undefined {
  // Get customer and linked login account
  const customer = db.prepare(`
    SELECT
      c.id,
      u.id AS user_id,
      c.customer_type,
      c.name,
      c.company_name,
      c.email,
      c.phone,
      u.is_active AS account_is_active,
      c.created_at,
      c.updated_at
    FROM customers AS c
    LEFT JOIN users AS u
      ON u.customer_id = c.id
    WHERE c.id = ?
  `).get(customerId) as AdminCustomer | undefined;

  if (!customer) {
    return undefined;
  }

  // Get saved addresses
  const addresses = db.prepare(`
    SELECT
      id,
      address_type,
      address_line,
      city,
      district,
      province,
      country,
      created_at
    FROM customer_addresses
    WHERE customer_id = ?
    ORDER BY created_at DESC
  `).all(customerId) as CustomerAddress[];

  // Get enquiries belonging to this customer
  const enquiries = db.prepare(`
    SELECT
      id,
      enquiry_number,
      status,
      created_at
    FROM enquiries
    WHERE customer_id = ?
    ORDER BY created_at DESC, id DESC
  `).all(customerId) as CustomerEnquirySummary[];

  // Get quotations through their enquiries
  const quotations = db.prepare(`
    SELECT
      q.id,
      q.enquiry_id,
      q.quotation_number,
      q.version_number,
      q.status,
      q.total_amount_paisa,
      q.created_at
    FROM quotations AS q
    INNER JOIN enquiries AS e
      ON e.id = q.enquiry_id
    WHERE e.customer_id = ?
    ORDER BY q.created_at DESC, q.id DESC
  `).all(customerId) as CustomerQuotationSummary[];

  // Get orders belonging to this customer
  const orders = db.prepare(`
    SELECT
      id,
      order_number,
      total_amount_paisa,
      status,
      payment_status,
      fulfillment_status,
      created_at
    FROM orders
    WHERE customer_id = ?
    ORDER BY created_at DESC, id DESC
  `).all(customerId) as CustomerOrderSummary[];

  // Get deliveries through their orders
  const deliveries = db.prepare(`
    SELECT
      d.id,
      d.order_id,
      o.order_number,
      d.delivery_number,
      d.status,
      d.scheduled_at,
      d.tracking_reference,
      d.delivered_at,
      d.created_at
    FROM deliveries AS d
    INNER JOIN orders AS o
      ON o.id = d.order_id
    WHERE o.customer_id = ?
    ORDER BY d.created_at DESC, d.id DESC
  `).all(customerId) as CustomerDeliverySummary[];

  //Return activity counts and records
  return {
    ...customer,
    addresses,

    activity: {
      total_enquiries: enquiries.length,
      total_quotations: quotations.length,
      total_orders: orders.length,
      total_deliveries: deliveries.length,
    },

    enquiries,
    quotations,
    orders,
    deliveries,
  };
}