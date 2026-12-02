import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Clock, Package, Plus, RefreshCw, SearchX, XCircle } from 'lucide-react'

import Button, { buttonStyles } from '../../../components/ui/Button'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorMessage from '../../../components/ui/ErrorMessage'
import Skeleton from '../../../components/ui/Skeleton'
import SummaryCard from '../../../components/ui/SummaryCard'
import { useDelayedVisible } from '../../../hooks/useDelayedVisible'
import { getAdminOrders } from '../../../services/api/orders.api'
import { usePageTitle } from '../../../utils/usePageTitle';

import type { AdminOrder } from './types/order.types'

import OrderFilters from './components/OrderFilters'
import OrdersTable from './components/OrdersTable'
import { orderStatusFilters, type OrderStatusFilter, type PaymentFilter } from './orderStatus'

export default function AdminOrdersPage() {
  usePageTitle("Orders");
  // null means "not loaded yet"
  const [orders, setOrders] = useState<AdminOrder[] | null>(null)
  const [error, setError] = useState('')
  const [refreshing, setRefreshing] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<OrderStatusFilter>('all')
  const [paymentStatus, setPaymentStatus] = useState<PaymentFilter>('all')

  useEffect(() => {
    let cancelled = false

    async function loadOrders() {
      try {
        setError('')

        const response = await getAdminOrders()
        if (!cancelled) setOrders(response.orders)
      } catch {
        if (!cancelled) setError('Unable to load orders. Please try again.')
      } finally {
        if (!cancelled) setRefreshing(false)
      }
    }

    void loadOrders()
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  function reload() {
    setRefreshing(true)
    setReloadKey((key) => key + 1)
  }

  function clearFilters() {
    setSearch('')
    setStatus('all')
    setPaymentStatus('all')
  }

  // Search and payment first, so the status chip counts follow them
  const base = useMemo(() => {
    const term = search.toLowerCase().trim()

    return (orders ?? []).filter((order) => {
      const matchesSearch =
        !term ||
        order.order_number.toLowerCase().includes(term) ||
        order.customer_name.toLowerCase().includes(term) ||
        order.customer_email.toLowerCase().includes(term) ||
        (order.company_name ?? '').toLowerCase().includes(term)

      const matchesPayment = paymentStatus === 'all' || order.payment_status === paymentStatus

      return matchesSearch && matchesPayment
    })
  }, [orders, search, paymentStatus])

  const filtered = useMemo(
    () => (status === 'all' ? base : base.filter((order) => order.status === status)),
    [base, status]
  )

  const counts = useMemo(
    () =>
      Object.fromEntries(
        orderStatusFilters.map((filter) => [
          filter,
          filter === 'all' ? base.length : base.filter((order) => order.status === filter).length,
        ])
      ) as Record<OrderStatusFilter, number>,
    [base]
  )

  const all = orders ?? []
  const activeOrders = all.filter(
    (order) => order.status === 'confirmed' || order.status === 'processing'
  ).length
  const completedOrders = all.filter((order) => order.status === 'completed').length
  const cancelledOrders = all.filter((order) => order.status === 'cancelled').length

  const loading = orders === null && !error
  const showSkeleton = useDelayedVisible(loading)

  function toggleStatus(next: OrderStatusFilter) {
    setStatus(status === next ? 'all' : next)
  }

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Orders</h1>
          <p className="mt-1 text-sm text-fg-muted">Manage customer orders, payments and fulfilment.</p>
        </div>

        <Link to="/admin/orders/create" className={`${buttonStyles()} w-fit`}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Create order
        </Link>
      </div>

      <div className="mt-8 space-y-6">
        {loading && (
          <div role="status" aria-label="Loading orders" className="min-h-[32rem]">
            {showSkeleton && (
              <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {[0, 1, 2, 3].map((n) => (
                    <Skeleton key={n} className="h-24 rounded-xl" />
                  ))}
                </div>
                <Skeleton className="h-28 rounded-xl" />
                <Skeleton className="h-72 rounded-xl" />
              </div>
            )}
          </div>
        )}

        {!loading && error && orders === null && (
          <ErrorMessage title="Unable to load orders" message={error} onRetry={reload} />
        )}

        {orders !== null && (
          <>
            {error && <ErrorMessage title="Unable to refresh orders" message={error} onRetry={reload} />}

            <section aria-label="Summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <SummaryCard label="Total orders" value={orders.length} icon={Package} />
              <SummaryCard label="Active orders" value={activeOrders} icon={Clock} />
              <SummaryCard
                label="Completed"
                value={completedOrders}
                icon={CheckCircle2}
                tone="success"
                active={status === 'completed'}
                onClick={() => toggleStatus('completed')}
              />
              <SummaryCard
                label="Cancelled"
                value={cancelledOrders}
                icon={XCircle}
                tone="muted"
                active={status === 'cancelled'}
                onClick={() => toggleStatus('cancelled')}
              />
            </section>

            {orders.length === 0 ? (
              <EmptyState
                as="h2"
                icon={<Package className="h-7 w-7" aria-hidden="true" />}
                title="No orders yet"
                message="Create an order from an accepted quotation to get started."
                action={
                  <Link to="/admin/orders/create" className={buttonStyles()}>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Create order
                  </Link>
                }
              />
            ) : (
              <>
                <OrderFilters
                  search={search}
                  status={status}
                  paymentStatus={paymentStatus}
                  counts={counts}
                  onSearchChange={setSearch}
                  onStatusChange={setStatus}
                  onPaymentStatusChange={setPaymentStatus}
                  onClear={clearFilters}
                />

                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm text-fg-muted" aria-live="polite">
                    Showing <span className="font-semibold text-fg">{filtered.length}</span> of{' '}
                    {orders.length} orders
                  </p>

                  <Button variant="ghost" size="sm" onClick={reload} disabled={refreshing}>
                    <RefreshCw
                      className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                    Refresh
                  </Button>
                </div>

                {filtered.length === 0 ? (
                  <EmptyState
                    as="h2"
                    icon={<SearchX className="h-7 w-7" aria-hidden="true" />}
                    title="No orders found"
                    message="Try a different search word, status or payment filter."
                    action={
                      <Button variant="secondary" size="sm" onClick={clearFilters}>
                        Clear filters
                      </Button>
                    }
                  />
                ) : (
                  <OrdersTable orders={filtered} />
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}