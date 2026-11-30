import { ChevronDown, Search, X } from 'lucide-react'

import Button from '../../../../components/ui/Button'
import { fieldClass } from '../../../../components/ui/fieldStyles'
import type { MachineCategory } from '../../../public/machine-catalog/types/machine.types'

interface MachineModelFiltersProps {
  search: string
  categoryId: string
  status: string
  categories: MachineCategory[]
  onSearchChange: (value: string) => void
  onCategoryChange: (value: string) => void
  onStatusChange: (value: string) => void
  onClear?: () => void
}

function MachineModelFilters({
  search,
  categoryId,
  status,
  categories,
  onSearchChange,
  onCategoryChange,
  onStatusChange,
  onClear,
}: MachineModelFiltersProps) {
  const hasFilters = Boolean(search || categoryId || status)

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
          placeholder="Search by name or model number"
          aria-label="Search machine models"
          className={`${fieldClass(false)} pl-9`}
        />
      </div>

      <div className="relative sm:w-48">
        <select
          value={categoryId}
          onChange={(event) => onCategoryChange(event.target.value)}
          aria-label="Filter by category"
          className={`${fieldClass(false)} appearance-none pr-9`}
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category.id} value={String(category.id)}>
              {category.name}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted"
          aria-hidden="true"
        />
      </div>

      <div className="relative sm:w-40">
        <select
          value={status}
          onChange={(event) => onStatusChange(event.target.value)}
          aria-label="Filter by status"
          className={`${fieldClass(false)} appearance-none pr-9`}
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted"
          aria-hidden="true"
        />
      </div>

      {hasFilters && onClear && (
        <Button variant="ghost" size="sm" onClick={onClear} className="sm:ml-auto">
          <X className="h-4 w-4" aria-hidden="true" />
          Clear filters
        </Button>
      )}
    </div>
  )
}

export default MachineModelFilters;