
export type DeliveryStatus =
  | "pending"
  | "scheduled"
  | "dispatched"
  | "partially_delivered"
  | "delivered"
  | "cancelled";

export type DeliveryItemStatus = "pending" | "dispatched" | "delivered";

export interface AdminDelivery {
  id: number;
  order_id: number;
  order_number: string;
  delivery_number: string;
  status: DeliveryStatus;

  address_line: string;
  city: string;
  district: string | null;
  province: string | null;
  country: string;

  tracking_reference: string | null;
  scheduled_at: string | null;
  notes: string | null;

  total_items: number;
  delivered_items: number;

  created_at: string;
  updated_at: string;
}

export interface AdminDeliveryItem {
  id: number;
  reservation_id: number;
  status: DeliveryItemStatus;
  dispatched_at: string | null;
  delivered_at: string | null;
  serial_number: string;
  machine_model_id: number;
  machine_model_name?: string;
}

export interface AdminDeliveryDetails
  extends Omit<AdminDelivery, "total_items" | "delivered_items"> {
  items: AdminDeliveryItem[];
}

export interface AdminDeliveriesResponse {
  success: boolean;
  data: AdminDelivery[];
}

export interface AdminDeliveryDetailsResponse {
  success: boolean;
  data: AdminDeliveryDetails;
}

export interface CreateDeliveryPayload {
  order_id: number;
  address_line: string;
  city: string;
  district?: string;
  province?: string;
  country: string;
  tracking_reference?: string;
  scheduled_at?: string;
  notes?: string;
}

export interface CreateDeliveryResponse {
  success: boolean;
  deliveryId: number;
  deliveryNumber: string;
}

export interface AssignDeliveryItemsPayload {
  reservation_ids: number[];
}

export interface UpdateDeliverySchedulePayload {
  scheduled_at: string;
  tracking_reference?: string;
  notes?: string;
}

export interface DeliveryMutationResponse {
  success: boolean;
  message: string;
}

export interface AvailableDeliveryReservation {
  reservation_id: number;
  machine_inventory_id: number;
  serial_number: string;
  machine_model_id: number;
  machine_model_name: string;
  warehouse_name: string;
}

export interface AvailableDeliveryReservationsResponse {
  success: boolean;
  reservations: AvailableDeliveryReservation[];
}
