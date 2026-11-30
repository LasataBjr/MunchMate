import { Building2, UserRound } from 'lucide-react'

import StatusBadge from '../../../../components/ui/StatusBadge'
import type { AdminCustomer } from '../types/customer.types'

export function AccountBadge({ status }: { status: number | null }) {
  if (status === null) return <StatusBadge tone="neutral">No login account</StatusBadge>
  if (status === 1) return <StatusBadge tone="success">Active</StatusBadge>
  return <StatusBadge tone="danger">Inactive</StatusBadge>
}

export function CustomerTypePill({ type }: { type: AdminCustomer['customer_type'] }) {
  const Icon = type === 'company' ? Building2 : UserRound

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-hover px-2.5 py-1 text-xs font-semibold capitalize text-fg-muted">
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {type}
    </span>
  )
}