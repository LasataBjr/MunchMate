
export interface DashboardSummary {
  total_customers: number;
  total_enquiries: number;
  total_quotations: number;
  total_orders: number;
}

export interface MonthlyOrder {
  month: string;
  label: string | null;
  count: number;
}

export interface DashboardStatusCount {
  status: string;
  count: number;
}

export interface DashboardPendingTasks {
  enquiries_to_review: number;
  quotations_awaiting_response: number;
  orders_awaiting_payment: number;
  paid_orders_awaiting_stock: number;
}

export interface DashboardRecentOrder {
  id: number;
  order_number: string;
  status: string;
  payment_status: string;
  fulfillment_status: string;
  total_amount_paisa: number;
  created_at: string;
  customer_name: string;
  company_name: string | null;
}

export interface AdminDashboardData {
  summary: DashboardSummary;
  monthly_orders: MonthlyOrder[];
  order_statuses: DashboardStatusCount[];
  enquiry_statuses: DashboardStatusCount[];
  quotation_statuses: DashboardStatusCount[];
  inventory_statuses: DashboardStatusCount[];
  pending_tasks: DashboardPendingTasks;
  recent_orders: DashboardRecentOrder[];
}

export interface AdminDashboardResponse {
  success: boolean;
  dashboard: AdminDashboardData;
}
