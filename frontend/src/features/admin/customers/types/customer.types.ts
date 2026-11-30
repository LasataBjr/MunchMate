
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

export interface AdminCustomersResponse {
  success: boolean;
  count: number;
  customers: AdminCustomer[];
}

export interface AdminCustomerDetailsResponse {
  success: boolean;
  customer: AdminCustomerDetails;
}
