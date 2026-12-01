import { Search, X } from 'lucide-react'

import Button from '../../../../components/ui/Button'
import FilterChips from '../../../../components/ui/FilterChips'
import { fieldClass } from '../../../../components/ui/fieldStyles'
import {
  deliveryFilterLabels,
  deliveryFilters,
  type DeliveryStatusFilter,
} from '../deliveryStatus'

interface Props {
  search: string
  status: DeliveryStatusFilter
  counts: Record<DeliveryStatusFilter, number>
  onSearchChange: (value: string) => void
  onStatusChange: (value: DeliveryStatusFilter) => void
  onClear: () => void
}

export default function DeliveryFilters({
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
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search delivery, order, city or tracking"
            aria-label="Search deliveries"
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
        label="Filter deliveries by status"
        options={deliveryFilters}
        labels={deliveryFilterLabels}
        counts={counts}
        value={status}
        onChange={onStatusChange}
      />
    </div>
  )
}