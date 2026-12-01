import { Link } from 'react-router-dom'

import RecordTable, { type RecordColumn } from '../../../../components/ui/RecordTable'
import { formatDate, formatDateTime } from '../../../../utils/formatDate'

import type { AdminDelivery } from '../types/delivery.types'
import DeliveryStatusBadge from './DeliveryStatusBadge'

interface Props {
  deliveries: AdminDelivery[]
}

function MachineProgress({ delivered, total }: { delivered: number; total: number }) {
  if (total === 0) return <span className="text-fg-muted">No machines yet</span>

  const percent = Math.round((delivered / total) * 100)

  return (
    <span className="inline-flex flex-col gap-1.5">
      <span className="tabular-nums text-fg">
        {delivered} of {total} delivered
      </span>
      <span aria-hidden="true" className="block h-1.5 w-24 overflow-hidden rounded-full bg-surface-alt">
        <span className="block h-full rounded-full bg-brand-red" style={{ width: `${percent}%` }} />
      </span>
    </span>
  )
}

const columns: RecordColumn<AdminDelivery>[] = [
  {
    key: 'delivery',
    header: 'Delivery',
    render: (delivery) => (
      <>
        <Link
          to={`/admin/deliveries/${delivery.id}`}
          className="block font-mono text-accent hover:underline"
        >
          {delivery.delivery_number}
        </Link>
        <span className="block text-xs font-normal text-fg-muted">
          Created {formatDate(delivery.created_at)}
        </span>
      </>
    ),
  },
  {
    key: 'order',
    header: 'Order',
    render: (delivery) => <span className="font-mono text-xs">{delivery.order_number}</span>,
  },
  {
    key: 'destination',
    header: 'Destination',
    render: (delivery) => (
      <>
        <span className="block font-medium text-fg">{delivery.city}</span>
        <span className="block text-xs text-fg-muted">
          {delivery.district || delivery.province || delivery.country}
        </span>
      </>
    ),
  },
  {
    key: 'machines',
    header: 'Machines',
    render: (delivery) => (
      <MachineProgress delivered={delivery.delivered_items} total={delivery.total_items} />
    ),
  },
  {
    key: 'scheduled',
    header: 'Scheduled',
    render: (delivery) =>
      delivery.scheduled_at ? formatDateTime(delivery.scheduled_at) : 'Not scheduled',
  },
  {
    key: 'status',
    header: 'Status',
    render: (delivery) => <DeliveryStatusBadge status={delivery.status} />,
  },
]

export default function DeliveriesTable({ deliveries }: Props) {
  return (
    <div className="rounded-xl border border-line bg-card p-4 shadow-sm sm:p-5">
      <RecordTable
        caption="Deliveries"
        columns={columns}
        rows={deliveries}
        getKey={(delivery) => delivery.id}
      />
    </div>
  )
}