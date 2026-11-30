import { ChevronDown, Search, X } from 'lucide-react'

import Button from '../../../../components/ui/Button'
import { fieldClass } from '../../../../components/ui/fieldStyles'

interface CustomerFiltersProps {
  search: string
  customerType: string
  accountStatus: string
  onSearchChange: (value: string) => void
  onCustomerTypeChange: (value: string) => void
  onAccountStatusChange: (value: string) => void
  onClear: () => void
}

function CustomerFilters({
  search,
  customerType,
  accountStatus,
  onSearchChange,
  onCustomerTypeChange,
  onAccountStatusChange,
  onClear,
}: CustomerFiltersProps) {
  const hasFilters = Boolean(search || customerType || accountStatus)

  return (
    <div
      role="search"
      className="flex flex-col gap-3 rounded-xl border border-line bg-card p-3 shadow-sm sm:flex-row sm:items-center"
    >
      <div className="relative sm:max-w-sm sm:flex-1">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted"
          aria-hidden="true"
        />
        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search by name, email, phone or company"
          aria-label="Search customers"
          className={`${fieldClass(false)} pl-9`}
        />
      </div>

      <div className="relative sm:w-44">
        <select
          value={customerType}
          onChange={(event) => onCustomerTypeChange(event.target.value)}
          aria-label="Filter by customer type"
          className={`${fieldClass(false)} appearance-none pr-9`}
        >
          <option value="">All types</option>
          <option value="individual">Individual</option>
          <option value="company">Company</option>
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted"
          aria-hidden="true"
        />
      </div>

      <div className="relative sm:w-48">
        <select
          value={accountStatus}
          onChange={(event) => onAccountStatusChange(event.target.value)}
          aria-label="Filter by login account"
          className={`${fieldClass(false)} appearance-none pr-9`}
        >
          <option value="">All accounts</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="unlinked">No login account</option>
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
  )
}

export default CustomerFilters;