import { Link } from 'react-router-dom'

import RecordTable, { type RecordColumn } from '../../../../components/ui/RecordTable'
import { formatDate } from '../../../../utils/formatDate'
import { formatOrderAmount } from '../../../../utils/orderFormatters'

import type { AdminOrder } from '../types/order.types'
import OrderStatusBadge from './OrderStatusBadge'

interface Props {
  orders: AdminOrder[]
}

const columns: RecordColumn<AdminOrder>[] = [
  {
    key: 'order',
    header: 'Order',
    render: (order) => (
      <>
        <Link to={`/admin/orders/${order.id}`} className="block font-mono text-accent hover:underline">
          {order.order_number}
        </Link>
        <span className="block text-xs font-normal text-fg-muted">{formatDate(order.created_at)}</span>
      </>
    ),
  },
  {
    key: 'customer',
    header: 'Customer',
    render: (order) => (
      <>
        <span className="block font-medium text-fg">{order.company_name || order.customer_name}</span>
        <span className="block break-all text-xs text-fg-muted">{order.customer_email}</span>
      </>
    ),
  },
  {
    key: 'quotation',
    header: 'Quotation',
    render: (order) => (
      <Link to={`/admin/quotations/${order.quotation_id}`} className="text-accent hover:underline">
        #{order.quotation_id}
      </Link>
    ),
  },
  {
    key: 'total',
    header: 'Total',
    align: 'right',
    render: (order) => (
      <span className="font-medium text-fg">{formatOrderAmount(order.total_amount_paisa)}</span>
    ),
  },
  { key: 'status', header: 'Order status', render: (order) => <OrderStatusBadge status={order.status} /> },
  { key: 'payment', header: 'Payment', render: (order) => <OrderStatusBadge status={order.payment_status} /> },
  {
    key: 'fulfilment',
    header: 'Fulfilment',
    render: (order) => <OrderStatusBadge status={order.fulfillment_status} />,
  },
]

export default function OrdersTable({ orders }: Props) {
  return (
    <div className="rounded-xl border border-line bg-card p-4 shadow-sm sm:p-5">
      <RecordTable
        caption="Orders"
        columns={columns}
        rows={orders}
        getKey={(order) => order.id}
      />
    </div>
  )
}