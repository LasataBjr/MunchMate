import { ChevronDown, Search, X } from 'lucide-react'

import Button from '../../../../components/ui/Button'
import FilterChips from '../../../../components/ui/FilterChips'
import { fieldClass } from '../../../../components/ui/fieldStyles'
import {
  paymentStatusFilters,
  paymentStatusLabels,
  providerFilterLabels,
  providerFilters,
  type PaymentStatusFilter,
  type ProviderFilter,
} from '../paymentStatus'

interface Props {
  search: string
  status: PaymentStatusFilter
  provider: ProviderFilter
  counts: Record<PaymentStatusFilter, number>
  onSearchChange: (value: string) => void
  onStatusChange: (value: PaymentStatusFilter) => void
  onProviderChange: (value: ProviderFilter) => void
  onClear: () => void
}

export default function PaymentFilters({
  search,
  status,
  provider,
  counts,
  onSearchChange,
  onStatusChange,
  onProviderChange,
  onClear,
}: Props) {
  const hasFilters = Boolean(search) || status !== 'all' || provider !== 'all'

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
            placeholder="Search payment, order, customer or reference"
            aria-label="Search payments"
            className={`${fieldClass(false)} pl-9`}
          />
        </div>

        <div className="relative sm:w-52">
          <select
            value={provider}
            onChange={(event) => onProviderChange(event.target.value as ProviderFilter)}
            aria-label="Filter by provider"
            className={`${fieldClass(false)} appearance-none pr-9`}
          >
            {providerFilters.map((filter) => (
              <option key={filter} value={filter}>
                {providerFilterLabels[filter]}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted"
            aria-hidden="true"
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
        label="Filter payments by status"
        options={paymentStatusFilters}
        labels={paymentStatusLabels}
        counts={counts}
        value={status}
        onChange={onStatusChange}
      />
    </div>
  )
}