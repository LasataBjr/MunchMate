import { ChevronDown, Search, X } from 'lucide-react'

import Button from '../../../../components/ui/Button'
import FilterChips from '../../../../components/ui/FilterChips'
import { fieldClass } from '../../../../components/ui/fieldStyles'
import {
  orderStatusFilterLabels,
  orderStatusFilters,
  paymentFilterLabels,
  paymentFilters,
  type OrderStatusFilter,
  type PaymentFilter,
} from '../orderStatus'

interface Props {
  search: string
  status: OrderStatusFilter
  paymentStatus: PaymentFilter
  counts: Record<OrderStatusFilter, number>
  onSearchChange: (value: string) => void
  onStatusChange: (value: OrderStatusFilter) => void
  onPaymentStatusChange: (value: PaymentFilter) => void
  onClear: () => void
}

export default function OrderFilters({
  search,
  status,
  paymentStatus,
  counts,
  onSearchChange,
  onStatusChange,
  onPaymentStatusChange,
  onClear,
}: Props) {
  const hasFilters = Boolean(search) || status !== 'all' || paymentStatus !== 'all'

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
            placeholder="Search by order, customer or email"
            aria-label="Search orders"
            className={`${fieldClass(false)} pl-9`}
          />
        </div>

        <div className="relative sm:w-48">
          <select
            value={paymentStatus}
            onChange={(event) => onPaymentStatusChange(event.target.value as PaymentFilter)}
            aria-label="Filter by payment status"
            className={`${fieldClass(false)} appearance-none pr-9`}
          >
            {paymentFilters.map((filter) => (
              <option key={filter} value={filter}>
                {paymentFilterLabels[filter]}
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
        label="Filter orders by status"
        options={orderStatusFilters}
        labels={orderStatusFilterLabels}
        counts={counts}
        value={status}
        onChange={onStatusChange}
      />
    </div>
  )
}