import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { isAxiosError } from 'axios'
import {
  ArrowLeft,
  ArrowRight,
  CreditCard,
  FileText,
  Mail,
  Package,
  Phone,
  Truck,
  UserRound,
  XCircle,
} from 'lucide-react'

import Avatar from '../../../components/ui/Avatar'
import { buttonStyles } from '../../../components/ui/Button'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorMessage from '../../../components/ui/ErrorMessage'
import ProgressSteps from '../../../components/ui/ProgressSteps'
import RecordTable, { type RecordColumn } from '../../../components/ui/RecordTable'
import Skeleton from '../../../components/ui/Skeleton'
import { useDelayedVisible } from '../../../hooks/useDelayedVisible'
import { getAdminOrderById, updateOrderStatus } from '../../../services/api/orders.api'
import { formatDateTime } from '../../../utils/formatDate'
import { getApiErrorMessage } from '../../../utils/getApiErrorMessage'
import { formatOrderAmount } from '../../../utils/orderFormatters'
import { getRecordStatus } from '../../../utils/recordStatus'
import { usePageTitle } from '../../../utils/usePageTitle';

import type { AdminOrder, OrderStatus } from './types/order.types'

import OrderStatusActions from './components/OrderStatusActions'
import OrderStatusBadge from './components/OrderStatusBadge'
import { getNextStep, getOrderProgress, orderSteps } from './orderStatus'

type OrderItem = NonNullable<AdminOrder['items']>[number]

const itemColumns: RecordColumn<OrderItem>[] = [
  { key: 'item', header: 'Item', render: (item) => item.description },
  { key: 'qty', header: 'Qty', align: 'right', render: (item) => item.quantity },
  {
    key: 'unit',
    header: 'Unit price',
    align: 'right',
    render: (item) => formatOrderAmount(item.unit_price_paisa),
  },
  {
    key: 'total',
    header: 'Line total',
    align: 'right',
    render: (item) => <span className="font-semibold text-fg">{formatOrderAmount(item.line_total_paisa)}</span>,
  },
]

export default function AdminOrderDetailsPage() {
  usePageTitle("Order details");
  const { id } = useParams()

  const orderId = Number(id)
  const validId = Boolean(id) && Number.isInteger(orderId) && orderId > 0

  const [order, setOrder] = useState<AdminOrder | null>(null)
  const [loading, setLoading] = useState(validId)
  const [error, setError] = useState('')
  const [notFound, setNotFound] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  const [updating, setUpdating] = useState(false)

  const showSkeleton = useDelayedVisible(loading)

  useEffect(() => {
    if (!validId) return

    let cancelled = false

    async function loadOrder() {
      try {
        setLoading(true)
        setError('')
        setNotFound(false)

        const response = await getAdminOrderById(orderId)
        if (!cancelled) setOrder(response.order)
      } catch (err) {
        if (cancelled) return

        if (isAxiosError(err) && err.response?.status === 404) {
          setNotFound(true)
        } else {
          setError('Unable to load order details.')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void loadOrder()
    return () => {
      cancelled = true
    }
  }, [orderId, validId, reloadKey])

  // Throws an Error with a readable message, which the actions component displays
  async function handleStatusChange(status: OrderStatus) {
    if (!order) return

    try {
      setUpdating(true)

      const response = await updateOrderStatus(order.id, status)
      setOrder(response.order)
    } catch (err) {
      throw new Error(getApiErrorMessage(err, 'Something went wrong. Please try again.'))
    } finally {
      setUpdating(false)
    }
  }

  const backLink = (
    <Link
      to="/admin/orders"
      className="inline-flex items-center gap-2 text-sm font-medium text-fg-muted transition-colors hover:text-accent"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      Orders
    </Link>
  )

  if (!validId || notFound) {
    return (
      <div>
        {backLink}
        <EmptyState
          as="h2"
          className="mt-6"
          icon={<Package className="h-7 w-7" aria-hidden="true" />}
          title="Order not found"
          message="This order does not exist or has been removed."
          action={
            <Link to="/admin/orders" className={buttonStyles()}>
              Back to orders
            </Link>
          }
        />
      </div>
    )
  }

  if (loading) {
    return (
      <div role="status" aria-label="Loading order" className="min-h-[32rem]">
        {backLink}
        {showSkeleton && (
          <>
            <Skeleton className="mt-6 h-9 w-72" />
            <div className="mt-8 grid gap-6 lg:grid-cols-3">
              <div className="space-y-6 lg:col-span-2">
                <Skeleton className="h-28 rounded-xl" />
                <Skeleton className="h-40 rounded-xl" />
                <Skeleton className="h-64 rounded-xl" />
              </div>
              <Skeleton className="h-96 rounded-xl" />
            </div>
          </>
        )}
      </div>
    )
  }

  if (error || !order) {
    return (
      <div>
        {backLink}
        <ErrorMessage
          className="mt-6"
          title="Unable to load order"
          message={error || 'Order not found.'}
          onRetry={() => setReloadKey((key) => key + 1)}
        />
      </div>
    )
  }

  const progress = getOrderProgress(order.status)
  const nextStep = getNextStep(order)
  const customerName = order.company_name || order.customer_name
  const orderStatusInfo = getRecordStatus(order.status)

  return (
    <div>
      {backLink}

      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm text-fg-muted">Order</p>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="break-all font-mono text-2xl font-extrabold tracking-tight sm:text-3xl">
              {order.order_number}
            </h1>
            <OrderStatusBadge status={order.status} />
          </div>
          <p className="mt-1 text-sm text-fg-muted">Created {formatDateTime(order.created_at)}</p>
        </div>

        <Link
          to={`/admin/quotations/${order.quotation_id}`}
          className={buttonStyles({ variant: 'secondary' })}
        >
          <FileText className="h-4 w-4" aria-hidden="true" />
          View quotation #{order.quotation_id}
        </Link>
      </div>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-3">
        {/* Main column */}
        <div className="space-y-6 lg:col-span-2">
          <section
            aria-label="Order progress"
            className="rounded-xl border border-line bg-card p-5 shadow-sm sm:p-6"
          >
            {progress === null ? (
              <div className="flex items-start gap-3">
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-fg-muted" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-fg">{orderStatusInfo.label}</p>
                  <p className="mt-1 text-sm text-fg-muted">This order is no longer active.</p>
                </div>
              </div>
            ) : (
              <ProgressSteps steps={orderSteps} current={progress} label="Order progress" />
            )}
          </section>

          <section
            aria-labelledby="actions-heading"
            className="rounded-xl border border-line bg-card p-5 shadow-sm sm:p-6"
          >
            <h2 id="actions-heading" className="font-semibold text-fg">
              Order actions
            </h2>

            {nextStep.text && (
              <div className="mt-3 flex flex-col gap-3 rounded-lg bg-surface-alt p-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-fg-muted">{nextStep.text}</p>

                {nextStep.action && (
                  <Link to={nextStep.action.to} className={`${buttonStyles({ size: 'sm' })} w-full sm:w-auto`}>
                    {nextStep.action.label}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                )}
              </div>
            )}

            <div className="mt-5">
              <OrderStatusActions order={order} loading={updating} onStatusChange={handleStatusChange} />
            </div>
          </section>

          <section
            aria-labelledby="items-heading"
            className="rounded-xl border border-line bg-card p-5 shadow-sm sm:p-6"
          >
            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-red/10 text-accent">
                <Package className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 id="items-heading" className="font-semibold text-fg">
                Ordered machines
              </h2>
            </div>

            {order.items && order.items.length > 0 ? (
              <RecordTable
                caption="Ordered machines"
                columns={itemColumns}
                rows={order.items}
                getKey={(item) => item.id}
              />
            ) : (
              <p className="py-6 text-center text-sm text-fg-muted">No order items found.</p>
            )}
          </section>
        </div>

        {/* Side column */}
        <aside className="space-y-6 lg:sticky lg:top-24">
          <section
            aria-labelledby="amount-heading"
            className="rounded-xl border border-line border-t-4 border-t-brand-red bg-card p-5 shadow-sm"
          >
            <h2 id="amount-heading" className="text-sm font-semibold text-fg">
              Order amount
            </h2>

            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-fg-muted">Subtotal</dt>
                <dd className="font-medium tabular-nums text-fg">{formatOrderAmount(order.subtotal_paisa)}</dd>
              </div>

              {order.discount_paisa > 0 && (
                <div className="flex justify-between gap-4">
                  <dt className="text-fg-muted">Discount</dt>
                  <dd className="font-medium tabular-nums text-success">
                    − {formatOrderAmount(order.discount_paisa)}
                  </dd>
                </div>
              )}

              {order.tax_amount_paisa > 0 && (
                <div className="flex justify-between gap-4">
                  <dt className="text-fg-muted">Tax</dt>
                  <dd className="font-medium tabular-nums text-fg">{formatOrderAmount(order.tax_amount_paisa)}</dd>
                </div>
              )}

              <div className="flex items-baseline justify-between gap-4 border-t border-line pt-4">
                <dt className="font-semibold text-fg">Total</dt>
                <dd className="text-2xl font-extrabold tabular-nums text-accent">
                  {formatOrderAmount(order.total_amount_paisa)}
                </dd>
              </div>
            </dl>
          </section>

          <section
            aria-labelledby="status-heading"
            className="rounded-xl border border-line bg-card p-5 shadow-sm"
          >
            <h2 id="status-heading" className="text-sm font-semibold text-fg">
              Payment and fulfilment
            </h2>

            <dl className="mt-4 space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-fg-muted" aria-hidden="true" />
                <div>
                  <dt className="text-fg-muted">Payment</dt>
                  <dd className="mt-1">
                    <OrderStatusBadge status={order.payment_status} />
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-fg-muted" aria-hidden="true" />
                <div>
                  <dt className="text-fg-muted">Fulfilment</dt>
                  <dd className="mt-1">
                    <OrderStatusBadge status={order.fulfillment_status} />
                  </dd>
                </div>
              </div>
            </dl>
          </section>

          <section
            aria-labelledby="customer-heading"
            className="rounded-xl border border-line bg-card p-5 shadow-sm"
          >
            <h2 id="customer-heading" className="mb-4 flex items-center gap-2 text-sm font-semibold text-fg">
              <UserRound className="h-4 w-4 text-accent" aria-hidden="true" />
              Customer
            </h2>

            <div className="flex items-center gap-3">
              <Avatar name={customerName} />
              <div className="min-w-0">
                <p className="font-semibold text-fg">{customerName}</p>
                {order.company_name && <p className="text-xs text-fg-muted">Contact: {order.customer_name}</p>}
              </div>
            </div>

            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-fg-muted" aria-hidden="true" />
                <div className="min-w-0">
                  <dt className="sr-only">Email</dt>
                  <dd>
                    <a href={`mailto:${order.customer_email}`} className="break-all text-accent hover:underline">
                      {order.customer_email}
                    </a>
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-fg-muted" aria-hidden="true" />
                <div>
                  <dt className="sr-only">Phone</dt>
                  <dd>
                    {order.customer_phone ? (
                      <a
                        href={`tel:${order.customer_phone.replace(/\s/g, '')}`}
                        className="text-accent hover:underline"
                      >
                        {order.customer_phone}
                      </a>
                    ) : (
                      <span className="text-fg-muted">No phone provided</span>
                    )}
                  </dd>
                </div>
              </div>
            </dl>

            <Link
              to={`/admin/customers/${order.customer_id}`}
              className={`${buttonStyles({ variant: 'secondary', size: 'sm' })} mt-4 w-full`}
            >
              View customer
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </section>
        </aside>
      </div>
    </div>
  )
}