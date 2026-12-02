import type { AdminOrder, OrderStatus, PaymentStatus } from './types/order.types'

export type OrderStatusFilter = 'all' | OrderStatus

export const orderStatusFilterLabels: Record<OrderStatusFilter, string> = {
  all: 'All',
  confirmed: 'Confirmed',
  processing: 'Processing',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

export const orderStatusFilters = Object.keys(orderStatusFilterLabels) as OrderStatusFilter[]

export type PaymentFilter = 'all' | PaymentStatus

export const paymentFilterLabels: Record<PaymentFilter, string> = {
  all: 'All payments',
  unpaid: 'Unpaid',
  pending: 'Payment pending',
  paid: 'Paid',
  partially_refunded: 'Partly refunded',
  refunded: 'Refunded',
}

export const paymentFilters = Object.keys(paymentFilterLabels) as PaymentFilter[]

export const orderSteps = ['Confirmed', 'Processing', 'Completed']

// null means the order left the normal path (cancelled or unknown).
// orderSteps.length means every step is done.
export function getOrderProgress(status: string): number | null {
  const index: Record<string, number> = { confirmed: 0, processing: 1, completed: 3 }
  return index[status] ?? null
}

export type NextStep = { text: string; action?: { label: string; to: string } }

// A plain-language hint about what the team can do next
export function getNextStep(order: AdminOrder): NextStep {
  if (order.status === 'cancelled') return { text: 'This order was cancelled.' }
  if (order.status === 'completed') return { text: 'This order is complete.' }

  if (order.payment_status === 'unpaid') return { text: 'Waiting for the customer to pay.' }
  if (order.payment_status === 'pending') return { text: 'Waiting for the payment to be confirmed.' }

  switch (order.fulfillment_status) {
    case 'awaiting_stock':
      return { text: 'Paid. Waiting for machines to be reserved from stock.' }
    case 'stock_reserved':
      return {
        text: 'Machines are reserved. Create a delivery for this order.',
        action: { label: 'Create delivery', to: '/admin/deliveries/create' },
      }
    case 'partially_dispatched':
    case 'partially_delivered':
      return { text: 'Delivery is in progress.' }
    case 'delivered':
      return { text: 'All machines are delivered. You can mark the order completed.' }
    default:
      return { text: '' }
  }
}