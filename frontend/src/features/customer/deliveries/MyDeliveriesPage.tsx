
import { useEffect, useMemo, useState } from 'react'
import { RefreshCw, SearchX, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { buttonStyles } from '../../../components/ui/Button'
import Button from '../../../components/ui/Button'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorMessage from '../../../components/ui/ErrorMessage'
import FilterChips from '../../../components/ui/FilterChips'
import Skeleton from '../../../components/ui/Skeleton'
import { useDelayedVisible } from '../../../hooks/useDelayedVisible'
import { getMyDeliveries } from '../../../services/api/deliveries.api'
import { usePageTitle } from '../../../utils/usePageTitle';

import type { MyDeliveryListItem } from './types/delivery.types'
import DeliveryCard from './components/DeliveryCard'
import {
  deliveryFilterLabels,
  matchesDeliveryFilter,
  type DeliveryFilter,
} from './deliveryStatus'

const filters = Object.keys(deliveryFilterLabels) as DeliveryFilter[]

export default function MyDeliveriesPage() {
  usePageTitle("My deliveries");
  const [deliveries, setDeliveries] = useState<MyDeliveryListItem[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  const [filter, setFilter] = useState<DeliveryFilter>('all')

  useEffect(() => {
    let cancelled = false

    async function loadDeliveries() {
      try {
        setError(null)

        const response = await getMyDeliveries()

        if (!cancelled) {
          setDeliveries(response.deliveries)
        }
      } catch {
        if (!cancelled) {
          setError('We could not load your deliveries. Please try again.')
        }
      } finally {
        if (!cancelled) {
          setRefreshing(false)
        }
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

  // Newest deliveries first
  const sorted = useMemo(
    () =>
      [...(deliveries ?? [])].sort(
        (a, b) => b.created_at.localeCompare(a.created_at)
      ),
    [deliveries]
  )

  const counts = useMemo(
    () =>
      Object.fromEntries(
        filters.map((f) => [
          f,
          sorted.filter((delivery) => matchesDeliveryFilter(delivery, f)).length,
        ])
      ) as Record<DeliveryFilter, number>,
    [sorted]
  )

  const visible = useMemo(
    () => sorted.filter((delivery) => matchesDeliveryFilter(delivery, filter)),
    [sorted, filter]
  )

  const loading = deliveries === null && !error
  const showSkeleton = useDelayedVisible(loading)

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            My deliveries
          </h1>

          <p className="mt-1 text-sm text-fg-muted">
            View and track deliveries for your machine orders.
          </p>
        </div>

        <Button
          variant="secondary"
          onClick={reload}
          disabled={refreshing}
          className="w-fit"
        >
          <RefreshCw
            className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          Refresh
        </Button>
      </div>

      <div className="mt-8">
        {loading && (
          <div
            role="status"
            aria-label="Loading your deliveries"
            className="min-h-96 space-y-4"
          >
            {showSkeleton &&
              [0, 1, 2].map((n) => (
                <Skeleton key={n} className="h-52 rounded-xl" />
              ))}
          </div>
        )}

        {!loading && error && deliveries === null && (
          <ErrorMessage
            title="Unable to load deliveries"
            message={error}
            onRetry={reload}
          />
        )}

        {deliveries !== null && deliveries.length === 0 && (
          <EmptyState
            as="h2"
            icon={<Truck className="h-7 w-7" aria-hidden="true" />}
            title="No deliveries yet"
            message="When a delivery is arranged for one of your orders, it will appear here."
            action={
                <Link to="/customer/orders" className={buttonStyles()}>
                View my orders
                </Link>
            }
            />
        )}

        {deliveries !== null && deliveries.length > 0 && (
          <>
            {error && (
              <ErrorMessage
                className="mb-5"
                title="Unable to refresh deliveries"
                message={error}
                onRetry={reload}
              />
            )}

            <div className="mb-5">
              <FilterChips
                label="Filter deliveries by status"
                options={filters}
                labels={deliveryFilterLabels}
                counts={counts}
                value={filter}
                onChange={setFilter}
              />
            </div>

            <div key={filter} className="page-enter">
              {visible.length === 0 ? (
                <EmptyState
                  as="h2"
                  icon={<SearchX className="h-7 w-7" aria-hidden="true" />}
                  title="No deliveries in this view"
                  message="There are no deliveries with this status."
                  action={
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setFilter('all')}
                    >
                      Show all
                    </Button>
                  }
                />
              ) : (
                <div className="space-y-4">
                  {visible.map((delivery) => (
                    <DeliveryCard
                      key={delivery.id}
                      delivery={delivery}
                    />
                  ))}
                </div>
              )}
            </div>
            
            <p className="mt-8 text-center text-sm text-fg-muted">
                Questions about a delivery?{' '}
                <Link to="/contact" className="font-medium text-accent hover:underline">
                    Contact us
                </Link>{' '}
                and include your delivery number.
            </p>
          </>
        )}
      </div>
    </div>
  )
}
