export type DeliveryStatusFilter =
  | 'all'
  | 'pending'
  | 'scheduled'
  | 'dispatched'
  | 'partially_delivered'
  | 'delivered'
  | 'cancelled'

export const deliveryFilterLabels: Record<DeliveryStatusFilter, string> = {
  all: 'All',
  pending: 'Pending',
  scheduled: 'Scheduled',
  dispatched: 'Dispatched',
  partially_delivered: 'Partly delivered',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

export const deliveryFilters = Object.keys(deliveryFilterLabels) as DeliveryStatusFilter[]

export const deliverySteps = ['Pending', 'Scheduled', 'Dispatched', 'Delivered']

// null means the delivery left the normal path (cancelled or unknown).
// deliverySteps.length means every step is done.
export function getDeliveryProgress(status: string): number | null {
  const index: Record<string, number> = {
    pending: 0,
    scheduled: 1,
    dispatched: 2,
    partially_delivered: 2,
    delivered: 4,
  }

  return index[status] ?? null
}

// Machines can be assigned and the schedule edited only before dispatch
export function canEditBeforeDispatch(status: string): boolean {
  return status === 'pending' || status === 'scheduled'
}