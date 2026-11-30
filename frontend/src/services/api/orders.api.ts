import { api } from '../../lib/api'

import type {
  MyOrdersResponse,
  MyOrderDetailsResponse,
} from '../../features/customer/orders/types/order.types';

import type {
  AdminOrdersResponse,
  AdminOrderDetailsResponse,
  QuotationRemainingResponse,
  CreateOrderInput,
  CreateOrderResponse,
  UpdateOrderStatusResponse,
  OrderStatus,
} from "../../features/admin/orders/types/order.types";

export async function getMyOrders() {
  const response = await api.get<MyOrdersResponse>('/orders/my')
  return response.data
}

export async function getMyOrderById(id: number) {
  const response = await api.get<MyOrderDetailsResponse>(`/orders/my/${id}`)
  return response.data
}

export async function getAdminOrders() {
  const response = await api.get<AdminOrdersResponse>("/orders");
  return response.data;
}

export async function getAdminOrderById(id: number) {
  const response = await api.get<AdminOrderDetailsResponse>(
    `/orders/${id}`
  );

  return response.data;
}

export async function getQuotationRemainingItems(quotationId: number) {
  const response = await api.get<QuotationRemainingResponse>(
    `/orders/quotations/${quotationId}/remaining`
  );

  return response.data;
}

export async function createOrder(input: CreateOrderInput) {
  const response = await api.post<CreateOrderResponse>(
    "/orders",
    input
  );

  return response.data;
}

export async function updateOrderStatus(
  id: number,
  status: OrderStatus
) {
  const response = await api.patch<UpdateOrderStatusResponse>(
    `/orders/${id}/status`,
    { status }
  );

  return response.data;
}