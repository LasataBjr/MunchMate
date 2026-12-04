import { Link } from 'react-router-dom'
import { ArrowRight, Package } from 'lucide-react'

import EmptyState from '../../../../components/ui/EmptyState'
import RecordTable, { type RecordColumn } from '../../../../components/ui/RecordTable'
import StatusBadge from '../../../../components/ui/StatusBadge'
import { formatDate } from '../../../../utils/formatDate'
import { formatOrderAmount } from '../../../../utils/orderFormatters'
import { getRecordStatus } from '../../../../utils/recordStatus'

import type { DashboardRecentOrder } from '../types/dashboard.types'

interface Props {
  orders: DashboardRecentOrder[]
}

function Status({ status }: { status: string }) {
  const { label, tone } = getRecordStatus(status)
  return <StatusBadge tone={tone}>{label}</StatusBadge>
}

const columns: RecordColumn<DashboardRecentOrder>[] = [
  {
    key: 'order',
    header: 'Order',
    render: (order) => (
      <Link
        to={`/admin/orders/${order.id}`}
        className="font-mono text-accent hover:underline"
      >
        {order.order_number}
      </Link>
    ),
  },
  {
    key: 'customer',
    header: 'Customer',
    render: (order) => order.company_name || order.customer_name,
  },
  {
    key: 'amount',
    header: 'Amount',
    align: 'right',
    render: (order) => (
      <span className="font-medium text-fg">{formatOrderAmount(order.total_amount_paisa)}</span>
    ),
  },
  { key: 'status', header: 'Order status', render: (order) => <Status status={order.status} /> },
  { key: 'payment', header: 'Payment', render: (order) => <Status status={order.payment_status} /> },
  { key: 'date', header: 'Date', render: (order) => formatDate(order.created_at) },
]

export default function RecentOrders({ orders }: Props) {
  return (
    <section
      aria-labelledby="recent-orders-heading"
      className="rounded-xl border border-line bg-card p-5 shadow-sm"
    >
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h2 id="recent-orders-heading" className="font-semibold text-fg">
            Recent orders
          </h2>
          <p className="mt-1 text-sm text-fg-muted">Latest customer orders</p>
        </div>

        <Link
          to="/admin/orders"
          className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
        >
          View all
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          icon={<Package className="h-7 w-7" aria-hidden="true" />}
          title="No orders yet"
        message="Create an order from an accepted quotation to see it here."
        />
      ) : (
        <RecordTable
          caption="Recent orders"
          columns={columns}
          rows={orders}
          getKey={(order) => order.id}
        />
      )}
    </section>
  )
}
