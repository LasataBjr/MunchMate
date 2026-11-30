
export type AdminPaymentStatus =
  | "pending"
  | "successful"
  | "failed"
  | "expired";

export interface AdminPayment {
  id: number;
  order_id: number;
  order_number: string;
  customer_name: string;
  customer_email: string;
  provider: string;
  payment_method: string | null;
  amount_paisa: number;
  currency: string;
  status: AdminPaymentStatus;
  provider_reference: string;
  provider_transaction_id: string | null;
  initiated_at: string;
  confirmed_at: string | null;
  failure_reason: string | null;

  qr_status: string | null;
  has_qr_message: number;
  qr_error_code: string | null;
  qr_attempted_at: string | null;
  qr_created_at: string | null;
  qr_error_at: string | null;
}

export interface AdminPaymentsResponse {
  success: boolean;
  count: number;
  payments: AdminPayment[];
}
