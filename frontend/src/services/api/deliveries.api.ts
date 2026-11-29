import { api } from '../../lib/api'

import type {
  MyDeliveriesResponse,
  MyDeliveryDetailsResponse,
} from '../../features/customer/deliveries/types/delivery.types'

export async function getMyDeliveries() {
  const response = await api.get<MyDeliveriesResponse>('/deliveries/my')
  return response.data
}

export async function getMyDeliveryById(id: number) {
  const response = await api.get<MyDeliveryDetailsResponse>(`/deliveries/my/${id}`)
  return response.data
}