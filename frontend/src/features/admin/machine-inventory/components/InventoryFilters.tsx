import { Search, X } from 'lucide-react'

import Button from '../../../../components/ui/Button'
import FilterChips from '../../../../components/ui/FilterChips'
import { fieldClass } from '../../../../components/ui/fieldStyles'
import {
  inventoryFilterLabels,
  inventoryFilters,
  type InventoryStatusFilter,
} from './inventoryStatus'

interface Props {
  search: string
  status: InventoryStatusFilter
  counts: Record<InventoryStatusFilter, number>
  onSearchChange: (value: string) => void
  onStatusChange: (value: InventoryStatusFilter) => void
  onClear: () => void
}

export default function InventoryFilters({
  search,
  status,
  counts,
  onSearchChange,
  onStatusChange,
  onClear,
}: Props) {
  const hasFilters = Boolean(search) || status !== 'all'

  return (
    <div
      role="search"
      className="flex flex-col gap-3 rounded-xl border border-line bg-card p-3 shadow-sm"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative sm:max-w-sm sm:flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by serial number, model or warehouse"
            aria-label="Search inventory"
            className={`${fieldClass(false)} pl-9`}
          />
        </div>

        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={onClear} className="sm:ml-auto">
            <X className="h-4 w-4" aria-hidden="true" />
            Clear filters
          </Button>
        )}
      </div>

      <FilterChips
        label="Filter machines by status"
        options={inventoryFilters}
        labels={inventoryFilterLabels}
        counts={counts}
        value={status}
        onChange={onStatusChange}
      />
    </div>
  )
}