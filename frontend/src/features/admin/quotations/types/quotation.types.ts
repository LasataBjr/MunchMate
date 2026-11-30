
export type QuotationStatus =
  | "draft"
  | "sent"
  | "accepted"
  | "rejected"
  | "expired"
  | "superseded";

export interface AdminQuotationItem {
  id: number;
  quotation_id: number;
  machine_model_id: number;
  description: string;
  quantity: number;
  unit_price_paisa: number;
  line_total_paisa: number;
  current_machine_name: string;
  model_number: string;
}

export interface AdminQuotation {
  id: number;
  enquiry_id: number;
  quotation_number: string;
  version_number: number;
  status: QuotationStatus;

  subtotal_paisa: number;
  discount_paisa: number;
  tax_amount_paisa: number;
  total_amount_paisa: number;

  valid_until: string | null;
  terms: string | null;
  created_at: string;
  updated_at?: string;

  enquiry_number: string;
  enquiry_status: string;

  customer_id: number;
  customer_type: "individual" | "company";
  customer_name: string;
  company_name: string | null;
  customer_email: string;
  customer_phone: string | null;

  created_by_name: string;

  item_count?: number;
  items?: AdminQuotationItem[];
}

export interface AdminQuotationsResponse {
  success: boolean;
  quotations: AdminQuotation[];
  total: number;
}

export interface AdminQuotationDetailsResponse {
  success: boolean;
  quotation: AdminQuotation;
}

export interface CreateQuotationInput {
  enquiry_id: number;
  items: {
    machine_model_id: number;
    quantity: number;
    description?: string;
    unit_price_paisa: number;
  }[];
  discount_paisa: number;
  tax_amount_paisa: number;
  valid_until?: string | null;
  terms?: string | null;
}

export type UpdateQuotationInput = Omit<CreateQuotationInput, "enquiry_id">;

export interface QuotationMutationResponse {
  success: boolean;
  message?: string;
  quotation: AdminQuotation;
}

// Minimal fields needed by the quotation creation form.
// Adjust these if your existing API uses different property names.
export interface QuotationEnquiryOption {
  id: number;
  enquiry_number: string;
  status: string;
  customer_name: string;
  customer_email?: string;
}

export interface QuotationMachineOption {
  id: number;
  name: string;
  model_number: string;
  base_price_paisa: number;
  is_active: number;
}