import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Clock, PackageCheck, Plus, RefreshCw, Route, SearchX, Truck } from 'lucide-react'

import Button, { buttonStyles } from '../../../components/ui/Button'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorMessage from '../../../components/ui/ErrorMessage'
import Skeleton from '../../../components/ui/Skeleton'
import SummaryCard from '../../../components/ui/SummaryCard'
import { useDelayedVisible } from '../../../hooks/useDelayedVisible'
import { getAdminDeliveries } from '../../../services/api/deliveries.api'
import { usePageTitle } from '../../../utils/usePageTitle';

import type { AdminDelivery } from './types/delivery.types'

import DeliveriesTable from './components/DeliveriesTable'
import DeliveryFilters from './components/DeliveryFilters'
import { deliveryFilters, type DeliveryStatusFilter } from './deliveryStatus'

export default function AdminDeliveriesPage() {
  usePageTitle("Deliveries");
  // null means "not loaded yet"
  const [deliveries, setDeliveries] = useState<AdminDelivery[] | null>(null)
  const [error, setError] = useState('')
  const [refreshing, setRefreshing] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<DeliveryStatusFilter>('all')

  useEffect(() => {
    let cancelled = false

    async function loadDeliveries() {
      try {
        setError('')

        const response = await getAdminDeliveries()
        if (!cancelled) setDeliveries(response.data)
      } catch {
        if (!cancelled) setError('Unable to load deliveries. Please try again.')
      } finally {
        if (!cancelled) setRefreshing(false)
      }
    }

    void loadDeliveries()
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
  }

  // Search first, so the chip counts follow the search box
  const searched = useMemo(() => {
    const term = search.toLowerCase().trim()
    const list = deliveries ?? []

    if (!term) return list

    return list.filter(
      (delivery) =>
        delivery.delivery_number.toLowerCase().includes(term) ||
        delivery.order_number.toLowerCase().includes(term) ||
        delivery.city.toLowerCase().includes(term) ||
        (delivery.tracking_reference ?? '').toLowerCase().includes(term)
    )
  }, [deliveries, search])

  const filtered = useMemo(
    () => (status === 'all' ? searched : searched.filter((delivery) => delivery.status === status)),
    [searched, status]
  )

  const counts = useMemo(
    () =>
      Object.fromEntries(
        deliveryFilters.map((filter) => [
          filter,
          filter === 'all'
            ? searched.length
            : searched.filter((delivery) => delivery.status === filter).length,
        ])
      ) as Record<DeliveryStatusFilter, number>,
    [searched]
  )

  const all = deliveries ?? []
  const pending = all.filter((delivery) => delivery.status === 'pending').length
  const inProgress = all.filter((delivery) =>
    ['scheduled', 'dispatched', 'partially_delivered'].includes(delivery.status)
  ).length
  const completed = all.filter((delivery) => delivery.status === 'delivered').length

  const loading = deliveries === null && !error
  const showSkeleton = useDelayedVisible(loading)

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Deliveries</h1>
          <p className="mt-1 text-sm text-fg-muted">
            Create shipments, dispatch machines and track delivery progress.
          </p>
        </div>

        <Link to="/admin/deliveries/create" className={`${buttonStyles()} w-fit`}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Create delivery
        </Link>
      </div>

      <div className="mt-8 space-y-6">
        {loading && (
          <div role="status" aria-label="Loading deliveries" className="min-h-[32rem]">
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

        {!loading && error && deliveries === null && (
          <ErrorMessage title="Unable to load deliveries" message={error} onRetry={reload} />
        )}

        {deliveries !== null && (
          <>
            {error && <ErrorMessage title="Unable to refresh deliveries" message={error} onRetry={reload} />}

            <section aria-label="Summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <SummaryCard label="Total deliveries" value={deliveries.length} icon={Truck} />
              <SummaryCard label="Pending" value={pending} icon={Clock} tone="muted" />
              <SummaryCard label="In progress" value={inProgress} icon={Route} />
              <SummaryCard label="Delivered" value={completed} icon={PackageCheck} tone="success" />
            </section>

            {deliveries.length === 0 ? (
              <EmptyState
                as="h2"
                icon={<Truck className="h-7 w-7" aria-hidden="true" />}
                title="No deliveries yet"
                message="Create a delivery for a paid order to start shipping machines."
                action={
                  <Link to="/admin/deliveries/create" className={buttonStyles()}>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Create delivery
                  </Link>
                }
              />
            ) : (
              <>
                <DeliveryFilters
                  search={search}
                  status={status}
                  counts={counts}
                  onSearchChange={setSearch}
                  onStatusChange={setStatus}
                  onClear={clearFilters}
                />

                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm text-fg-muted" aria-live="polite">
                    Showing <span className="font-semibold text-fg">{filtered.length}</span> of{' '}
                    {deliveries.length} deliveries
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
                    title="No deliveries found"
                    message="Try a different search word or status."
                    action={
                      <Button variant="secondary" size="sm" onClick={clearFilters}>
                        Clear filters
                      </Button>
                    }
                  />
                ) : (
                  <DeliveriesTable deliveries={filtered} />
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}