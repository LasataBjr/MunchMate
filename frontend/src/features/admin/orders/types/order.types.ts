export type OrderStatus =
  | "confirmed"
  | "processing"
  | "completed"
  | "cancelled";

export type PaymentStatus =
  | "unpaid"
  | "pending"
  | "paid"
  | "partially_refunded"
  | "refunded";

export type FulfillmentStatus =
  | "awaiting_stock"
  | "stock_reserved"
  | "partially_dispatched"
  | "partially_delivered"
  | "delivered";

export interface AdminOrderItem {
  id: number;
  order_id: number;
  quotation_item_id: number;
  machine_model_id: number;
  description: string;
  quantity: number;
  unit_price_paisa: number;
  line_total_paisa: number;
}

export interface AdminOrder {
  id: number;
  customer_id: number;
  quotation_id: number;
  order_number: string;
  status: OrderStatus;
  payment_status: PaymentStatus;
  fulfillment_status: FulfillmentStatus;
  subtotal_paisa: number;
  discount_paisa: number;
  tax_amount_paisa: number;
  total_amount_paisa: number;
  created_at: string;
  updated_at: string;
  customer_name: string;
  company_name: string | null;
  customer_email: string;
  customer_phone: string | null;
  items?: AdminOrderItem[];
}

export interface AdminOrdersResponse {
  success: boolean;
  orders: AdminOrder[];
}

export interface AdminOrderDetailsResponse {
  success: boolean;
  order: AdminOrder & {
    items: AdminOrderItem[];
  };
}

export interface CreateOrderItemInput {
  quotation_item_id: number;
  quantity: number;
}

export interface CreateOrderInput {
  quotation_id: number;
  items: CreateOrderItemInput[];
}

export interface CreateOrderResponse {
  success: boolean;
  message: string;
  order: AdminOrder & {
    items: AdminOrderItem[];
  };
}

export interface UpdateOrderStatusResponse {
  success: boolean;
  message: string;
  order: AdminOrder & {
    items: AdminOrderItem[];
  };
}

export interface RemainingQuotation {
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
}

export interface RemainingQuotationItem {
  quotation_item_id: number;
  machine_model_id: number;
  description: string;
  quoted_quantity: number;
  unit_price_paisa: number;
  line_total_paisa: number;
  current_machine_name: string;
  model_number: string;
  ordered_quantity: number;
  remaining_quantity: number;
}

export interface QuotationRemainingResponse {
  success: boolean;
  quotation: RemainingQuotation;
  items: RemainingQuotationItem[];
}