import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, PackageOpen } from 'lucide-react'

import Button from '../../../../components/ui/Button'
import ErrorMessage from '../../../../components/ui/ErrorMessage'
import Input from '../../../../components/ui/Input'
import Select from '../../../../components/ui/Select'
import Skeleton from '../../../../components/ui/Skeleton'
import StatusBadge from '../../../../components/ui/StatusBadge'
import Textarea from '../../../../components/ui/Textarea'
import { useDelayedVisible } from '../../../../hooks/useDelayedVisible'
import { createDelivery } from '../../../../services/api/deliveries.api'
import { getAdminOrders } from '../../../../services/api/orders.api'
import { getApiErrorMessage } from '../../../../utils/getApiErrorMessage'
import { getRecordStatus } from '../../../../utils/recordStatus'

import type { AdminOrder } from '../../orders/types/order.types'
import type { CreateDeliveryPayload } from '../types/delivery.types'

interface Props {
  onCreated?: (deliveryId: number) => void
}

function Status({ status }: { status: string }) {
  const { label, tone } = getRecordStatus(status)
  return <StatusBadge tone={tone}>{label}</StatusBadge>
}

export default function DeliveryForm({ onCreated }: Props) {
  const navigate = useNavigate()

  const [orders, setOrders] = useState<AdminOrder[] | null>(null)
  const [loadError, setLoadError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const [orderId, setOrderId] = useState('')
  const [addressLine, setAddressLine] = useState('')
  const [city, setCity] = useState('')
  const [district, setDistrict] = useState('')
  const [province, setProvince] = useState('')
  const [country, setCountry] = useState('Nepal')
  const [trackingReference, setTrackingReference] = useState('')
  const [scheduledAt, setScheduledAt] = useState('')
  const [notes, setNotes] = useState('')

  const loadingOrders = orders === null && !loadError
  const showSkeleton = useDelayedVisible(loadingOrders)

  useEffect(() => {
    let cancelled = false

    async function loadOrders() {
      try {
        setLoadError('')

        const response = await getAdminOrders()
        if (!cancelled) setOrders(response.orders)
      } catch {
        if (!cancelled) setLoadError('Unable to load orders.')
      }
    }

    void loadOrders()
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  const eligibleOrders = (orders ?? []).filter(
    (order) => order.payment_status === 'paid' && ['confirmed', 'processing'].includes(order.status)
  )

  const selectedOrder = eligibleOrders.find((order) => String(order.id) === orderId)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!orderId) {
      setError('Please select an order.')
      return
    }

    const payload: CreateDeliveryPayload = {
      order_id: Number(orderId),
      address_line: addressLine.trim(),
      city: city.trim(),
      country: country.trim(),
      ...(district.trim() && { district: district.trim() }),
      ...(province.trim() && { province: province.trim() }),
      ...(trackingReference.trim() && {
        tracking_reference: trackingReference.trim(),
      }),
      ...(scheduledAt && {
        scheduled_at: new Date(scheduledAt).toISOString(),
      }),
      ...(notes.trim() && { notes: notes.trim() }),
    }

    try {
      setSubmitting(true)
      setError('')

      const response = await createDelivery(payload)
      onCreated?.(response.deliveryId)
      navigate(`/admin/deliveries/${response.deliveryId}`)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to create delivery.'))
    } finally {
      setSubmitting(false)
    }
  }

  if (loadingOrders) {
    return (
      <div role="status" aria-label="Loading eligible orders" className="min-h-[32rem]">
        {showSkeleton && (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <Skeleton className="h-40 rounded-xl" />
              <Skeleton className="h-72 rounded-xl" />
            </div>
            <Skeleton className="h-72 rounded-xl" />
          </div>
        )}
      </div>
    )
  }

  if (loadError) {
    return (
      <ErrorMessage
        title="Unable to load the form"
        message={loadError}
        onRetry={() => setReloadKey((key) => key + 1)}
      />
    )
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid items-start gap-6 lg:grid-cols-3">
        {/* Main column */}
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-xl border border-line bg-card p-5 shadow-sm sm:p-6">
            <h2 className="text-base font-semibold text-fg">Order</h2>
            <p className="mt-1 text-sm text-fg-muted">
              Only paid orders with confirmed or processing status can be delivered.
            </p>

            <div className="mt-5">
              <Select
                label="Select order"
                required
                value={orderId}
                onChange={(event) => setOrderId(event.target.value)}
                placeholder="Choose an eligible order"
                options={eligibleOrders.map((order) => ({
                  value: String(order.id),
                  label: `${order.order_number} — ${order.company_name || order.customer_name}`,
                }))}
              />
            </div>

            {eligibleOrders.length === 0 && (
              <div
                role="status"
                className="mt-4 flex items-start gap-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <p>There are currently no paid orders eligible for delivery.</p>
              </div>
            )}
          </section>

          <section className="rounded-xl border border-line bg-card p-5 shadow-sm sm:p-6">
            <h2 className="text-base font-semibold text-fg">Delivery address</h2>
            <p className="mt-1 text-sm text-fg-muted">Where the machines should be delivered.</p>

            <div className="mt-5 space-y-5">
              <Input
                label="Address"
                required
                value={addressLine}
                onChange={(event) => setAddressLine(event.target.value)}
                placeholder="Street, building, area..."
              />

              <div className="grid gap-5 sm:grid-cols-2">
                <Input
                  label="City"
                  required
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                />

                <Input
                  label="District"
                  value={district}
                  onChange={(event) => setDistrict(event.target.value)}
                />

                <Input
                  label="Province"
                  value={province}
                  onChange={(event) => setProvince(event.target.value)}
                />

                <Input
                  label="Country"
                  required
                  value={country}
                  onChange={(event) => setCountry(event.target.value)}
                />
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-line bg-card p-5 shadow-sm sm:p-6">
            <h2 className="text-base font-semibold text-fg">Shipment information</h2>
            <p className="mt-1 text-sm text-fg-muted">
              Optional. You can add or change these before dispatching.
            </p>

            <div className="mt-5 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <Input
                  label="Tracking reference"
                  value={trackingReference}
                  onChange={(event) => setTrackingReference(event.target.value)}
                  placeholder="Optional tracking number"
                />

                <Input
                  label="Scheduled date and time"
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={(event) => setScheduledAt(event.target.value)}
                />
              </div>

              <Textarea
                label="Notes"
                rows={4}
                maxLength={1000}
                showCount
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Optional delivery instructions..."
              />
            </div>
          </section>
        </div>

        {/* Side column */}
        <aside className="lg:sticky lg:top-24">
          <section
            aria-labelledby="order-summary-heading"
            className="rounded-xl border border-line border-t-4 border-t-brand-red bg-card p-5 shadow-sm"
          >
            <h2 id="order-summary-heading" className="text-sm font-semibold text-fg">
              Selected order
            </h2>

            {selectedOrder ? (
              <dl className="mt-4 space-y-4 text-sm">
                <div>
                  <dt className="text-xs text-fg-muted">Order</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-fg">{selectedOrder.order_number}</dd>
                </div>

                <div>
                  <dt className="text-xs text-fg-muted">Customer</dt>
                  <dd className="mt-0.5 font-medium text-fg">
                    {selectedOrder.company_name || selectedOrder.customer_name}
                  </dd>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Status status={selectedOrder.status} />
                  <Status status={selectedOrder.payment_status} />
                </div>
              </dl>
            ) : (
              <div className="mt-4 rounded-lg bg-surface-alt p-4 text-center">
                <PackageOpen className="mx-auto h-8 w-8 text-fg-muted" aria-hidden="true" />
                <p className="mt-2 text-sm text-fg-muted">Choose an order to see its details here.</p>
              </div>
            )}

            <div className="mt-5 border-t border-line pt-4">
              <p className="text-xs font-semibold text-fg">After creating the delivery</p>
              <ol className="mt-2 list-inside list-decimal space-y-1 text-xs leading-5 text-fg-muted">
                <li>Assign the reserved machines</li>
                <li>Confirm the schedule and tracking</li>
                <li>Dispatch, then mark each machine delivered</li>
              </ol>
            </div>

            {error && (
              <p
                role="alert"
                className="mt-5 rounded-lg border border-danger-line bg-danger-bg px-3 py-2 text-sm text-danger"
              >
                {error}
              </p>
            )}

            <div className="mt-5 flex flex-col gap-2">
              <Button
                type="submit"
                size="lg"
                fullWidth
                loading={submitting}
                loadingText="Creating..."
                disabled={eligibleOrders.length === 0}
              >
                Create delivery
              </Button>

              <Button
                type="button"
                variant="secondary"
                fullWidth
                disabled={submitting}
                onClick={() => navigate('/admin/deliveries')}
              >
                Cancel
              </Button>
            </div>
          </section>
        </aside>
      </div>
    </form>
  )
}