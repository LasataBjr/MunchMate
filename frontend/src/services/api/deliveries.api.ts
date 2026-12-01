import { api } from '../../lib/api'

import type {
  MyDeliveriesResponse,
  MyDeliveryDetailsResponse,
} from '../../features/customer/deliveries/types/delivery.types';

import type {
  AdminDeliveriesResponse,
  AdminDeliveryDetailsResponse,
  CreateDeliveryPayload,
  CreateDeliveryResponse,
  AssignDeliveryItemsPayload,
  UpdateDeliverySchedulePayload,
  DeliveryMutationResponse,
  AvailableDeliveryReservationsResponse,
} from "../../features/admin/deliveries/types/delivery.types";


export async function getMyDeliveries() {
  const response = await api.get<MyDeliveriesResponse>('/deliveries/my')
  return response.data
}

export async function getMyDeliveryById(id: number) {
  const response = await api.get<MyDeliveryDetailsResponse>(`/deliveries/my/${id}`)
  return response.data
}

// Admin API
export async function getAdminDeliveries() {
  const response = await api.get<AdminDeliveriesResponse>("/deliveries");
  return response.data;
}

export async function getAdminDeliveryById(id: number) {
  const response = await api.get<AdminDeliveryDetailsResponse>(
    `/deliveries/${id}`
  );

  return response.data;
}

export async function createDelivery(input: CreateDeliveryPayload) {
  const response = await api.post<CreateDeliveryResponse>(
    "/deliveries",
    input
  );

  return response.data;
}

export async function getAvailableDeliveryReservations(orderId: number) {
  const response = await api.get<AvailableDeliveryReservationsResponse>(
    `/deliveries/orders/${orderId}/available-reservations`
  );

  return response.data;
}

export async function assignDeliveryItems(
  deliveryId: number,
  input: AssignDeliveryItemsPayload
) {
  const response = await api.post<DeliveryMutationResponse>(
    `/deliveries/${deliveryId}/items`,
    input
  );

  return response.data;
}

export async function dispatchDelivery(deliveryId: number) {
  const response = await api.patch<DeliveryMutationResponse>(
    `/deliveries/${deliveryId}/dispatch`
  );

  return response.data;
}

export async function markDeliveryItemDelivered(itemId: number) {
  const response = await api.patch<DeliveryMutationResponse>(
    `/deliveries/items/${itemId}/delivered`
  );

  return response.data;
}

export async function updateDeliverySchedule(
  deliveryId: number,
  input: UpdateDeliverySchedulePayload
) {
  const response = await api.patch<DeliveryMutationResponse>(
    `/deliveries/${deliveryId}/schedule`,
    input
  );

  return response.data;
}