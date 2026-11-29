import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, MapPin, Package, Truck } from 'lucide-react'

import { buttonStyles } from '../../../../components/ui/Button'
import StatusBadge from '../../../../components/ui/StatusBadge'
import { formatDate } from '../../../../utils/formatDate'

import type { MyDeliveryListItem } from '../types/delivery.types'
import { getDeliveryStatus } from '../deliveryStatus'

export default function DeliveryCard({ delivery }: { delivery: MyDeliveryListItem }) {
  const status = getDeliveryStatus(delivery.status)

  const address = [
    delivery.address_line,
    delivery.city,
    delivery.district,
    delivery.province,
    delivery.country,
  ]
    .filter(Boolean)
    .join(', ')

  const hasItems = delivery.total_items > 0
  const progress = hasItems ? Math.round((delivery.delivered_items / delivery.total_items) * 100) : 0

  return (
    <article className="rounded-xl border border-line bg-card p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-brand-red/10 text-accent">
            <Truck className="h-5 w-5" aria-hidden="true" />
          </span>

          <div className="min-w-0">
            <h2 className="truncate font-mono text-base font-semibold text-fg">
              {delivery.delivery_number}
            </h2>
            <p className="text-xs text-fg-muted">For order {delivery.order_number}</p>
          </div>
        </div>

        <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
      </div>

      {/* Machine progress */}
      <div className="mt-5">
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="flex items-center gap-1.5 text-fg-muted">
            <Package className="h-4 w-4" aria-hidden="true" />
            {hasItems
              ? `${delivery.delivered_items} of ${delivery.total_items} machines delivered`
              : 'Machines not assigned yet'}
          </span>
          {hasItems && <span className="font-semibold tabular-nums text-fg">{progress}%</span>}
        </div>

        {hasItems && (
          <div
            role="progressbar"
            aria-label="Delivery progress"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            className="mt-2 h-2 overflow-hidden rounded-full bg-surface-alt"
          >
            <div
              className="h-full rounded-full bg-brand-red transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </div>

      <dl className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <dt className="flex items-center gap-1.5 text-xs text-fg-muted">
            <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
            Scheduled date
          </dt>
          <dd className="mt-1 text-sm font-medium text-fg">
            {delivery.scheduled_at ? formatDate(delivery.scheduled_at) : 'Not scheduled yet'}
          </dd>
        </div>

        <div>
          <dt className="flex items-center gap-1.5 text-xs text-fg-muted">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            Delivery address
          </dt>
          <dd className="mt-1 text-sm text-fg">{address || 'Address not provided'}</dd>
        </div>

        {delivery.tracking_reference && (
          <div className="sm:col-span-2">
            <dt className="text-xs text-fg-muted">Tracking reference</dt>
            <dd className="mt-1 break-all font-mono text-sm text-fg">{delivery.tracking_reference}</dd>
          </div>
        )}
      </dl>

      <div className="mt-5 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-fg-muted">{status.hint}</p>

        <Link
          to={`/customer/deliveries/${delivery.id}`}
          className={`${buttonStyles({ variant: 'secondary', size: 'sm' })} w-full sm:w-auto`}
        >
          View details
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  )
}