import { CalendarDays, Package } from 'lucide-react'

import StatusBadge from '../../../../components/ui/StatusBadge'
import { formatDate } from '../../../../utils/formatDate'

import type { MyDeliveryItem } from '../types/delivery.types'
import { getDeliveryItemStatus } from '../deliveryStatus'

export default function DeliveryItemCard({ item }: { item: MyDeliveryItem }) {
  const status = getDeliveryItemStatus(item.status)

  return (
    <article className="rounded-xl border border-line bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-red/10 text-accent">
            <Package className="h-5 w-5" aria-hidden="true" />
          </span>

          <div className="min-w-0">
            <h3 className="font-semibold text-fg">{item.machine_model_name}</h3>
            <p className="mt-0.5 text-sm text-fg-muted">
              Serial number: <span className="break-all font-mono text-fg">{item.serial_number}</span>
            </p>
          </div>
        </div>

        <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
      </div>

      <dl className="mt-4 grid gap-3 border-t border-line pt-3 sm:grid-cols-2">
        <div>
          <dt className="flex items-center gap-1.5 text-xs text-fg-muted">
            <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
            Dispatched
          </dt>
          <dd className="mt-1 text-sm text-fg">
            {item.dispatched_at ? formatDate(item.dispatched_at) : 'Not dispatched yet'}
          </dd>
        </div>

        <div>
          <dt className="flex items-center gap-1.5 text-xs text-fg-muted">
            <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
            Delivered
          </dt>
          <dd className="mt-1 text-sm text-fg">
            {item.delivered_at ? formatDate(item.delivered_at) : 'Not delivered yet'}
          </dd>
        </div>
      </dl>
    </article>
  )
}