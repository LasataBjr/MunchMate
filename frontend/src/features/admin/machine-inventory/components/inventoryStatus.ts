import type { StatusTone } from '../../../../components/ui/StatusBadge'
import type { InventoryStatus } from '../types/inventory.types'

type StatusInfo = { label: string; tone: StatusTone; bar: string }

export const inventoryStatusInfo: Record<InventoryStatus, StatusInfo> = {
  available: { label: 'Available', tone: 'success', bar: 'bg-success' },
  reserved: { label: 'Reserved', tone: 'info', bar: 'bg-blue-500' },
  dispatched: { label: 'Dispatched', tone: 'info', bar: 'bg-indigo-500' },
  maintenance: { label: 'Maintenance', tone: 'warning', bar: 'bg-amber-500' },
  returned: { label: 'Returned', tone: 'neutral', bar: 'bg-slate-400' },
}

export const inventoryStatuses = Object.keys(inventoryStatusInfo) as InventoryStatus[]

export type InventoryStatusFilter = 'all' | InventoryStatus

export const inventoryFilters: InventoryStatusFilter[] = ['all', ...inventoryStatuses]

export const inventoryFilterLabels: Record<InventoryStatusFilter, string> = {
  all: 'All',
  available: inventoryStatusInfo.available.label,
  reserved: inventoryStatusInfo.reserved.label,
  dispatched: inventoryStatusInfo.dispatched.label,
  maintenance: inventoryStatusInfo.maintenance.label,
  returned: inventoryStatusInfo.returned.label,
}