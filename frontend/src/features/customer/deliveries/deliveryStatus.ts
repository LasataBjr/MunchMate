import type {DeliveryStatus, DeliveryItemStatus,} from './types/delivery.types'

export function getDeliveryStatus(status: DeliveryStatus) {
  const statuses = {
    pending: {
      label: 'Pending',
      tone: 'warning' as const,
      hint: 'Your delivery is waiting to be scheduled.',
    },
    scheduled: {
      label: 'Scheduled',
      tone: 'info' as const,
      hint: 'Your delivery has been scheduled.',
    },
    dispatched: {
      label: 'Dispatched',
      tone: 'info' as const,
      hint: 'Your machines have been dispatched.',
    },
    partially_delivered: {
      label: 'Partially delivered',
      tone: 'warning' as const,
      hint: 'Some machines have been delivered. Others are still pending.',
    },
    delivered: {
      label: 'Delivered',
      tone: 'success' as const,
      hint: 'All machines in this delivery have been delivered.',
    },
  }

  return statuses[status]
}

export function getDeliveryItemStatus(status: DeliveryItemStatus) {
  const statuses = {
    pending: {
      label: 'Pending',
      tone: 'warning' as const,
    },
    dispatched: {
      label: 'Dispatched',
      tone: 'info' as const,
    },
    delivered: {
      label: 'Delivered',
      tone: 'success' as const,
    },
  }

  return statuses[status]
}

export type DeliveryFilter = 'all' | DeliveryStatus;

export const deliveryFilterLabels: Record<DeliveryFilter, string> = {
  all: 'All',
  pending: 'Pending',
  scheduled: 'Scheduled',
  dispatched: 'Dispatched',
  partially_delivered: 'Partially delivered',
  delivered: 'Delivered',
}

export function matchesDeliveryFilter(
  delivery: { status: DeliveryStatus },
  filter: DeliveryFilter
) {
  return filter === 'all' || delivery.status === filter
}