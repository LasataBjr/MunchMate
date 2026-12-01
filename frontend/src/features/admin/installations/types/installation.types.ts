
export type InstallationStatus =
  | "pending"
  | "scheduled"
  | "in_progress"
  | "completed"
  | "cancelled";

export interface Installation {
  id: number;
  order_id: number;
  delivery_id: number | null;
  order_number: string;
  delivery_number: string | null;

  status: InstallationStatus;

  address_line: string | null;
  city: string | null;
  district: string | null;
  province: string | null;
  country: string | null;

  scheduled_at: string | null;
  completed_at: string | null;

  assigned_to: number | null;
  assigned_to_name: string | null;

  notes: string | null;
  created_at: string;

  total_items: number;
}

export interface InstallationItem {
  id: number;
  reservation_id: number;
  machine_inventory_id: number;
  serial_number: string;
  machine_model_id: number;
  delivery_id: number;
  delivered_at: string | null;
}

export interface InstallationDetails extends Installation {
  items: InstallationItem[];
}

export interface InstallationsResponse {
  success: boolean;
  data: Installation[];
}

export interface InstallationDetailsResponse {
  success: boolean;
  data: InstallationDetails;
}

export interface CreateInstallationPayload {
  order_id: number;
  delivery_id?: number;
  address_line?: string;
  city?: string;
  district?: string;
  province?: string;
  country?: string;
  notes?: string;
}

export interface CreateInstallationResponse {
  success: boolean;
  installationId: number;
}

export interface AssignInstallationItemsPayload {
  reservation_ids: number[];
}

export interface UpdateInstallationSchedulePayload {
  scheduled_at: string;
  assigned_to?: number | null;
}

export interface InstallationMutationResponse {
  success: boolean;
  installationId: number;
  assignedCount?: number;
}
