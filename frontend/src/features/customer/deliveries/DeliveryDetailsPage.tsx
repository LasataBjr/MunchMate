import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CalendarCheck, CalendarDays, Hash, HelpCircle, MapPin, Package, Truck } from 'lucide-react'

import { buttonStyles } from '../../../components/ui/Button'
import ErrorMessage from '../../../components/ui/ErrorMessage'
import Skeleton from '../../../components/ui/Skeleton'
import StatusBadge from '../../../components/ui/StatusBadge'
import { useDelayedVisible } from '../../../hooks/useDelayedVisible'
import { getMyDeliveryById } from '../../../services/api/deliveries.api'
import { formatDate } from '../../../utils/formatDate'
import { usePageTitle } from '../../../utils/usePageTitle';

import type { MyDeliveryDetails } from './types/delivery.types'
import { getDeliveryStatus } from './deliveryStatus'
import DeliveryItemCard from './components/DeliveryItemCard'

export default function DeliveryDetailsPage() {
  usePageTitle("My Delivery Details");
  const { id } = useParams<{ id: string }>()

  const [delivery, setDelivery] = useState<MyDeliveryDetails | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function loadDelivery() {
      try {
        setLoading(true)
        setError(null)

        if (!id || !/^[1-9]\d*$/.test(id)) {
          throw new Error('Invalid delivery ID')
        }

        const response = await getMyDeliveryById(Number(id))

        if (!cancelled) {
          setDelivery(response.delivery)
        }
      } catch {
        if (!cancelled) {
          setError('We could not load this delivery. It may not exist or may no longer be available.')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void loadDelivery()

    return () => {
      cancelled = true
    }
  }, [id, reloadKey])

  const showSkeleton = useDelayedVisible(loading)

  const backLink = (
    <Link
      to="/customer/deliveries"
      className="inline-flex items-center gap-2 text-sm font-medium text-fg-muted transition-colors hover:text-accent"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      My deliveries
    </Link>
  )

  if (loading) {
    return (
      <div role="status" aria-label="Loading delivery details" className="min-h-[32rem]">
        {backLink}
        {showSkeleton && (
          <>
            <Skeleton className="mt-6 h-9 w-72" />
            <div className="mt-8 grid gap-6 lg:grid-cols-3">
              <div className="space-y-6 lg:col-span-2">
                <Skeleton className="h-36 rounded-xl" />
                <Skeleton className="h-64 rounded-xl" />
              </div>
              <Skeleton className="h-80 rounded-xl" />
            </div>
          </>
        )}
      </div>
    )
  }

  if (error || !delivery) {
    return (
      <div>
        {backLink}
        <ErrorMessage
          className="mt-6"
          title="Unable to load delivery"
          message={error ?? 'Delivery not found.'}
          onRetry={() => setReloadKey((key) => key + 1)}
        />
      </div>
    )
  }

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
    <div>
      {backLink}

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm text-fg-muted">Delivery</p>
          <h1 className="break-all font-mono text-2xl font-extrabold tracking-tight sm:text-3xl">
            {delivery.delivery_number}
          </h1>
          <p className="mt-1 text-sm text-fg-muted">For order {delivery.order_number}</p>
        </div>

        <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
      </div>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-3">
        {/* Main column */}
        <div className="space-y-6 lg:col-span-2">
          <section
            aria-labelledby="progress-heading"
            className="rounded-xl border border-line bg-card p-5 shadow-sm sm:p-6"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 id="progress-heading" className="font-semibold text-fg">
                Delivery progress
              </h2>
              {hasItems && (
                <span className="text-sm font-semibold tabular-nums text-fg">{progress}%</span>
              )}
            </div>

            {status.hint && <p className="mt-1 text-sm text-fg-muted">{status.hint}</p>}

            {hasItems ? (
              <>
                <div
                  role="progressbar"
                  aria-label="Delivery progress"
                  aria-valuenow={progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="mt-5 h-3 overflow-hidden rounded-full bg-surface-alt"
                >
                  <div
                    className="h-full rounded-full bg-brand-red transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <p className="mt-3 text-sm text-fg-muted">
                  <span className="font-semibold text-fg">{delivery.delivered_items}</span> of{' '}
                  <span className="font-semibold text-fg">{delivery.total_items}</span> machines
                  delivered
                </p>
              </>
            ) : (
              <p className="mt-4 rounded-lg bg-surface-alt p-3 text-sm text-fg-muted">
                Machines have not been assigned to this delivery yet.
              </p>
            )}
          </section>

          <section aria-labelledby="machines-heading">
            <div className="mb-4 flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-red/10 text-accent">
                <Package className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 id="machines-heading" className="font-semibold text-fg">
                Machines in this delivery
              </h2>
            </div>

            {delivery.items.length === 0 ? (
              <div className="rounded-xl border border-dashed border-line bg-surface-alt px-6 py-10 text-center">
                <p className="font-medium text-fg">No machines assigned yet</p>
                <p className="mt-1 text-sm text-fg-muted">
                  The machines will appear here once they are assigned to this delivery.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {delivery.items.map((item) => (
                  <DeliveryItemCard key={item.id} item={item} />
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Side column */}
        <aside className="space-y-6 lg:sticky lg:top-24">
          <section
            aria-labelledby="info-heading"
            className="rounded-xl border border-line border-t-4 border-t-brand-red bg-card p-5 shadow-sm"
          >
            <h2 id="info-heading" className="text-sm font-semibold text-fg">
              Delivery information
            </h2>

            <dl className="mt-4 space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-fg-muted" aria-hidden="true" />
                <div>
                  <dt className="text-fg-muted">Scheduled date</dt>
                  <dd className="font-medium text-fg">
                    {delivery.scheduled_at ? formatDate(delivery.scheduled_at) : 'Not scheduled yet'}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CalendarCheck className="mt-0.5 h-4 w-4 shrink-0 text-fg-muted" aria-hidden="true" />
                <div>
                  <dt className="text-fg-muted">Delivered date</dt>
                  <dd className="font-medium text-fg">
                    {delivery.delivered_at ? formatDate(delivery.delivered_at) : 'Not delivered yet'}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-fg-muted" aria-hidden="true" />
                <div className="min-w-0">
                  <dt className="text-fg-muted">Delivery address</dt>
                  <dd className="font-medium text-fg">{address || 'Address not provided'}</dd>
                </div>
              </div>

              {delivery.tracking_reference && (
                <div className="flex items-start gap-3">
                  <Hash className="mt-0.5 h-4 w-4 shrink-0 text-fg-muted" aria-hidden="true" />
                  <div className="min-w-0">
                    <dt className="text-fg-muted">Tracking reference</dt>
                    <dd className="break-all font-mono font-medium text-fg">
                      {delivery.tracking_reference}
                    </dd>
                  </div>
                </div>
              )}
            </dl>
          </section>

          <section
            aria-labelledby="help-heading"
            className="rounded-xl border border-line bg-surface p-5"
          >
            <h2 id="help-heading" className="flex items-center gap-2 text-sm font-semibold text-fg">
              <HelpCircle className="h-4 w-4 text-accent" aria-hidden="true" />
              Questions about this delivery?
            </h2>
            <p className="mt-2 text-sm leading-6 text-fg-muted">
              Contact us and include your delivery number so we can help you quickly.
            </p>
            <Link
              to="/contact"
              className={`${buttonStyles({ variant: 'secondary', size: 'sm' })} mt-4`}
            >
              <Truck className="h-4 w-4" aria-hidden="true" />
              Contact us
            </Link>
          </section>
        </aside>
      </div>
    </div>
  )
}