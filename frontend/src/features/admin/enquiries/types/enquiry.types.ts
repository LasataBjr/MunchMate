export type EnquiryStatus =
  | "new"
  | "reviewing"
  | "quoted"
  | "converted"
  | "cancelled";

// One enquiry in the admin list
export interface AdminEnquiry {
  id: number;
  enquiry_number: string;
  status: EnquiryStatus;
  message: string | null;
  created_at: string;
  customer_name: string;
  company_name: string | null;
  email: string;
  phone: string | null;
  total_items: number;
}

// Response from GET /api/enquiries
export interface AdminEnquiriesResponse {
  success: boolean;
  total: number;
  enquiries: AdminEnquiry[];
}

// A machine included in an enquiry
export interface AdminEnquiryItem {
  id: number;
  machine_model_id: number;
  machine_name: string;
  model_number: string;
  quantity: number;
  notes: string | null;
}

// Full enquiry information for the admin detail page
export interface AdminEnquiryDetails {
  id: number;
  enquiry_number: string;
  status: EnquiryStatus;
  message: string | null;
  created_at: string;
  updated_at: string;

  customer_id: number;
  customer_type: "individual" | "company";
  customer_name: string;
  company_name: string | null;
  email: string;
  phone: string | null;

  items: AdminEnquiryItem[];
}

// Response from GET /api/enquiries/:id
export interface AdminEnquiryDetailsResponse {
  success: boolean;
  enquiry: AdminEnquiryDetails;
}

// Data sent to PATCH /api/enquiries/:id/status
export interface UpdateEnquiryStatusInput {
  status: EnquiryStatus;
}

// Response from PATCH /api/enquiries/:id/status
export interface UpdateEnquiryStatusResponse {
  success: boolean;
  message: string;
  enquiry: {
    id: number;
    enquiry_number: string;
    status: EnquiryStatus;
    message: string | null;
    created_at: string;
    updated_at: string;
  };
}

