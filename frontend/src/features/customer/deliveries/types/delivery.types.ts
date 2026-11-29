export type DeliveryStatus =
  | 'pending'
  | 'scheduled'
  | 'dispatched'
  | 'partially_delivered'
  | 'delivered'

export type DeliveryItemStatus =
  | 'pending'
  | 'dispatched'
  | 'delivered'

export interface MyDeliveryListItem {
  id: number
  order_id: number
  order_number: string
  delivery_number: string
  status: DeliveryStatus
  address_line: string
  city: string
  district: string | null
  province: string | null
  country: string
  tracking_reference: string | null
  scheduled_at: string | null
  delivered_at: string | null
  created_at: string
  total_items: number
  delivered_items: number
}

export interface MyDeliveryItem {
  id: number
  reservation_id: number
  status: DeliveryItemStatus
  dispatched_at: string | null
  delivered_at: string | null
  serial_number: string
  machine_model_id: number
  machine_model_name: string
}

export interface MyDeliveryDetails extends MyDeliveryListItem {
  items: MyDeliveryItem[]
}

export interface MyDeliveriesResponse {
  success: boolean
  count: number
  deliveries: MyDeliveryListItem[]
}

export interface MyDeliveryDetailsResponse {
  success: boolean
  delivery: MyDeliveryDetails
}