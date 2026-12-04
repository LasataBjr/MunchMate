
import { api } from "../../lib/api";

import type {
  AdminPaymentsResponse,
} from "../../features/admin/payments/types/payment.types";

// Payment statuses stored in our database
export type PaymentStatus =
  | "pending"
  | "successful"
  | "failed"
  | "expired";

export type Payment = {
  id: number;
  order_id: number;
  order_number: string;
  provider: string;
  payment_method: string | null;
  amount_paisa: number;
  currency: string;
  status: PaymentStatus;
  provider_reference: string;
  provider_transaction_id: string | null;
  initiated_at: string;
  confirmed_at: string | null;
  qr_status?: "requesting" | "created" | "unknown" | null;
  has_qr_message?: number | boolean;
  qr_error_code?: string | null;
};

export type CustomerPaymentsResponse = {
  success: boolean;
  count: number;
  payments: Payment[];
};

export type InitiateFonepayPaymentResponse = {
  success: boolean
  message: string
  payment: {
    id: number
    order_id: number
    amount_paisa: number
    currency: string
    status: PaymentStatus
    provider_reference: string
    qr_message: string
  }
}


export type GetPaymentQrResponse = {
  success: boolean;
  message: string;
  payment: {
    id: number;
    order_id: number;
    order_number: string;
    amount_paisa: number;
    currency: string;
    status: PaymentStatus;
    qr_message: string;
  };
};


// Response from checking Fonepay payment status
export type CheckPaymentStatusResponse = {
  success: boolean;
  message: string;
  payment_id: number;
  order_id: number;
  payment_status: "pending" | "successful" | "failed";
  transaction_id: string | null;
  already_processed?: boolean;
  verification_required?: boolean;
};

// Get payment history for the logged-in customer
export async function getMyPayments() {
  const response = await api.get<CustomerPaymentsResponse>(
    "/payments/my"
  );

  return response.data;
}


export async function getPaymentQr(paymentId: number) {
  const response = await api.get<GetPaymentQrResponse>(
    `/payments/${paymentId}/qr`
  );

  return response.data;
}


// Start Fonepay QR generation for a customer's order
export async function initiateFonepayPayment(orderId: number) {
  const response = await api.post<InitiateFonepayPaymentResponse>(
    `/payments/orders/${orderId}/fonepay`
  );

  return response.data;
}


// Check the status of an existing Fonepay payment
export async function checkPaymentStatus(paymentId: number) {
  const response = await api.post<CheckPaymentStatusResponse>(
    `/payments/${paymentId}/check-status`
  );

  return response.data;
}

export async function getAdminPayments() {
  const response = await api.get<AdminPaymentsResponse>(
    "/payments/admin"
  );

  return response.data;
}