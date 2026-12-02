import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { isAxiosError } from 'axios'
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Hash,
  Info,
  MapPin,
  Save,
  StickyNote,
  Truck,
  XCircle,
} from 'lucide-react'

import Button, { buttonStyles } from '../../../components/ui/Button'
import ConfirmDialog from '../../../components/ui/ConfirmDialog'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorMessage from '../../../components/ui/ErrorMessage'
import Input from '../../../components/ui/Input'
import ProgressSteps from '../../../components/ui/ProgressSteps'
import Skeleton from '../../../components/ui/Skeleton'
import Textarea from '../../../components/ui/Textarea'
import { useDelayedVisible } from '../../../hooks/useDelayedVisible'
import {
  getAdminDeliveryById,
  dispatchDelivery,
  updateDeliverySchedule,
} from '../../../services/api/deliveries.api'
import { formatDateTime, toDateTimeLocal } from '../../../utils/formatDate'
import { getApiErrorMessage } from '../../../utils/getApiErrorMessage'
import { getRecordStatus } from '../../../utils/recordStatus'
import { usePageTitle } from '../../../utils/usePageTitle';

import type { AdminDeliveryDetails } from './types/delivery.types'

import AvailableReservations from './components/AvailableReservations'
import DeliveryItemsTable from './components/DeliveryItemsTable'
import DeliveryStatusBadge from './components/DeliveryStatusBadge'
import { canEditBeforeDispatch, deliverySteps, getDeliveryProgress } from './deliveryStatus'

export default function AdminDeliveryDetailsPage() {
  usePageTitle("Delivery details");
  const { id } = useParams<{ id: string }>()

  const deliveryId = Number(id)
  const validId = Boolean(id) && Number.isInteger(deliveryId) && deliveryId > 0

  const [delivery, setDelivery] = useState<AdminDeliveryDetails | null>(null)
  const [error, setError] = useState('')
  const [notFound, setNotFound] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  // Form fields are filled from the server on the first load and after saving,
  // so reloading after other actions never overwrites what you are typing
  const syncFormRef = useRef(true)
  const [scheduledAt, setScheduledAt] = useState('')
  const [trackingReference, setTrackingReference] = useState('')
  const [notes, setNotes] = useState('')

  const [savingSchedule, setSavingSchedule] = useState(false)
  const [scheduleError, setScheduleError] = useState('')
  const [scheduleSaved, setScheduleSaved] = useState(false)

  const [confirmDispatch, setConfirmDispatch] = useState(false)
  const [dispatching, setDispatching] = useState(false)
  const [dispatchError, setDispatchError] = useState<string | null>(null)

  useEffect(() => {
    syncFormRef.current = true
  }, [deliveryId])

  useEffect(() => {
    if (!validId) return

    let cancelled = false

    async function loadDelivery() {
      try {
        setError('')
        setNotFound(false)

        const response = await getAdminDeliveryById(deliveryId)
        if (cancelled) return

        setDelivery(response.data)

        if (syncFormRef.current) {
          setScheduledAt(toDateTimeLocal(response.data.scheduled_at))
          setTrackingReference(response.data.tracking_reference ?? '')
          setNotes(response.data.notes ?? '')
          syncFormRef.current = false
        }
      } catch (err) {
        if (cancelled) return

        if (isAxiosError(err) && err.response?.status === 404) {
          setNotFound(true)
        } else {
          setError('Unable to load delivery details.')
        }
      }
    }

    void loadDelivery()
    return () => {
      cancelled = true
    }
  }, [deliveryId, validId, reloadKey])

  function refresh(syncForm = false) {
    syncFormRef.current = syncForm
    setReloadKey((key) => key + 1)
  }

  async function handleDispatch() {
    if (!delivery) return

    try {
      setDispatching(true)
      setDispatchError(null)

      await dispatchDelivery(delivery.id)

      setConfirmDispatch(false)
      refresh()
    } catch (err) {
      setDispatchError(
        getApiErrorMessage(
          err,
          'Unable to dispatch delivery. Check that machines are assigned and still reserved.'
        )
      )
    } finally {
      setDispatching(false)
    }
  }

  async function handleScheduleUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!delivery) return

    if (!scheduledAt) {
      setScheduleError('Please select a schedule date and time.')
      return
    }

    try {
      setSavingSchedule(true)
      setScheduleError('')
      setScheduleSaved(false)

      await updateDeliverySchedule(delivery.id, {
        scheduled_at: new Date(scheduledAt).toISOString(),
        ...(trackingReference.trim() && {
          tracking_reference: trackingReference.trim(),
        }),
        ...(notes.trim() && { notes: notes.trim() }),
      })

      setScheduleSaved(true)
      refresh(true)
    } catch (err) {
      setScheduleError(getApiErrorMessage(err, 'Unable to update delivery schedule.'))
    } finally {
      setSavingSchedule(false)
    }
  }

  const backLink = (
    <Link
      to="/admin/deliveries"
      className="inline-flex items-center gap-2 text-sm font-medium text-fg-muted transition-colors hover:text-accent"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      Deliveries
    </Link>
  )

  const current = delivery && delivery.id === deliveryId ? delivery : null
  const loading = validId && !current && !error && !notFound
  const showSkeleton = useDelayedVisible(loading)

  if (!validId || notFound) {
    return (
      <div>
        {backLink}
        <EmptyState
          as="h2"
          className="mt-6"
          icon={<Truck className="h-7 w-7" aria-hidden="true" />}
          title="Delivery not found"
          message="This delivery does not exist or has been removed."
          action={
            <Link to="/admin/deliveries" className={buttonStyles()}>
              Back to deliveries
            </Link>
          }
        />
      </div>
    )
  }

  if (loading) {
    return (
      <div role="status" aria-label="Loading delivery" className="min-h-[32rem]">
        {backLink}
        {showSkeleton && (
          <>
            <Skeleton className="mt-6 h-9 w-72" />
            <div className="mt-8 grid gap-6 lg:grid-cols-3">
              <div className="space-y-6 lg:col-span-2">
                <Skeleton className="h-28 rounded-xl" />
                <Skeleton className="h-64 rounded-xl" />
              </div>
              <Skeleton className="h-72 rounded-xl" />
            </div>
          </>
        )}
      </div>
    )
  }

  if (!current) {
    return (
      <div>
        {backLink}
        <ErrorMessage
          className="mt-6"
          title="Unable to load delivery"
          message={error || 'Delivery not found.'}
          onRetry={() => refresh(true)}
        />
      </div>
    )
  }

  const canAssign = canEditBeforeDispatch(current.status)
  const canDispatch =
    canAssign && current.items.length > 0 && current.items.every((item) => item.status === 'pending')
  const progress = getDeliveryProgress(current.status)
  const statusInfo = getRecordStatus(current.status)

  const placeLine = [current.city, current.district, current.province].filter(Boolean).join(', ')

  return (
    <div>
      {backLink}

      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm text-fg-muted">Delivery</p>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="break-all font-mono text-2xl font-extrabold tracking-tight sm:text-3xl">
              {current.delivery_number}
            </h1>
            <DeliveryStatusBadge status={current.status} />
          </div>
          <p className="mt-1 text-sm text-fg-muted">
            For order{' '}
            <Link
              to={`/admin/orders/${current.order_id}`}
              className="font-mono text-accent hover:underline"
            >
              {current.order_number}
            </Link>
          </p>
        </div>

        {canDispatch && (
          <Button
            onClick={() => {
              setDispatchError(null)
              setConfirmDispatch(true)
            }}
          >
            <Truck className="h-4 w-4" aria-hidden="true" />
            Dispatch delivery
          </Button>
        )}
      </div>

      {canAssign && !canDispatch && (
        <div
          role="status"
          className="mt-6 flex items-start gap-3 rounded-xl border border-line bg-card p-4 text-sm text-fg-muted"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
          <p>
            {current.items.length === 0
              ? 'Assign at least one reserved machine below to enable dispatch.'
              : 'Dispatch is unavailable because some machines are no longer pending.'}
          </p>
        </div>
      )}

      {error && (
        <ErrorMessage
          className="mt-6"
          title="Unable to refresh the delivery"
          message={error}
          onRetry={() => refresh()}
        />
      )}

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-3">
        {/* Main column */}
        <div className="space-y-6 lg:col-span-2">
          <section
            aria-label="Delivery progress"
            className="rounded-xl border border-line bg-card p-5 shadow-sm sm:p-6"
          >
            {progress === null ? (
              <div className="flex items-start gap-3">
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-fg-muted" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-fg">{statusInfo.label}</p>
                  <p className="mt-1 text-sm text-fg-muted">This delivery is no longer active.</p>
                </div>
              </div>
            ) : (
              <ProgressSteps steps={deliverySteps} current={progress} label="Delivery progress" />
            )}
          </section>

          <DeliveryItemsTable
            items={current.items}
            deliveryStatus={current.status}
            onUpdated={() => refresh()}
          />

          {canAssign && (
            <AvailableReservations
              deliveryId={current.id}
              orderId={current.order_id}
              onAssigned={() => refresh()}
            />
          )}

          {canAssign && (
            <section
              aria-labelledby="schedule-heading"
              className="rounded-xl border border-line bg-card p-5 shadow-sm sm:p-6"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-red/10 text-accent">
                  <CalendarClock className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 id="schedule-heading" className="font-semibold text-fg">
                    Schedule and tracking
                  </h2>
                  <p className="mt-0.5 text-sm text-fg-muted">
                    You can update these details before dispatch. Times use this browser's time zone.
                  </p>
                </div>
              </div>

              <form onSubmit={handleScheduleUpdate} className="mt-6 space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Input
                    label="Scheduled date and time"
                    type="datetime-local"
                    required
                    value={scheduledAt}
                    onChange={(event) => {
                      setScheduleSaved(false)
                      setScheduledAt(event.target.value)
                    }}
                  />

                  <Input
                    label="Tracking reference"
                    value={trackingReference}
                    onChange={(event) => {
                      setScheduleSaved(false)
                      setTrackingReference(event.target.value)
                    }}
                  />
                </div>

                <Textarea
                  label="Notes"
                  rows={3}
                  maxLength={1000}
                  showCount
                  value={notes}
                  onChange={(event) => {
                    setScheduleSaved(false)
                    setNotes(event.target.value)
                  }}
                />

                {scheduleError && (
                  <p
                    role="alert"
                    className="rounded-lg border border-danger-line bg-danger-bg px-4 py-3 text-sm text-danger"
                  >
                    {scheduleError}
                  </p>
                )}

                {scheduleSaved && (
                  <p
                    role="status"
                    className="flex items-center gap-2 rounded-lg border border-success-line bg-success-bg px-4 py-3 text-sm text-success"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Schedule saved.
                  </p>
                )}

                <div className="flex justify-end">
                  <Button
                    type="submit"
                    variant="secondary"
                    loading={savingSchedule}
                    loadingText="Saving..."
                    disabled={!scheduledAt}
                  >
                    <Save className="h-4 w-4" aria-hidden="true" />
                    Save schedule
                  </Button>
                </div>
              </form>
            </section>
          )}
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
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-fg-muted" aria-hidden="true" />
                <div className="min-w-0">
                  <dt className="text-fg-muted">Delivery address</dt>
                  <dd className="font-medium leading-6 text-fg">
                    {current.address_line}
                    <br />
                    {placeLine}
                    <br />
                    {current.country}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-fg-muted" aria-hidden="true" />
                <div>
                  <dt className="text-fg-muted">Scheduled</dt>
                  <dd className="font-medium text-fg">
                    {current.scheduled_at ? formatDateTime(current.scheduled_at) : 'Not scheduled yet'}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Hash className="mt-0.5 h-4 w-4 shrink-0 text-fg-muted" aria-hidden="true" />
                <div className="min-w-0">
                  <dt className="text-fg-muted">Tracking reference</dt>
                  <dd className="break-all font-mono font-medium text-fg">
                    {current.tracking_reference || 'Not provided'}
                  </dd>
                </div>
              </div>
            </dl>
          </section>

          {current.notes && (
            <section
              aria-labelledby="notes-heading"
              className="rounded-xl border border-line bg-card p-5 shadow-sm"
            >
              <h2 id="notes-heading" className="flex items-center gap-2 text-sm font-semibold text-fg">
                <StickyNote className="h-4 w-4 text-accent" aria-hidden="true" />
                Delivery notes
              </h2>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-fg-muted">{current.notes}</p>
            </section>
          )}
        </aside>
      </div>

      <ConfirmDialog
        open={confirmDispatch}
        title="Dispatch this delivery?"
        description="The assigned machines will be marked as dispatched in inventory. After dispatching, machines can no longer be assigned or the schedule edited."
        confirmLabel="Dispatch delivery"
        loadingLabel="Dispatching..."
        loading={dispatching}
        error={dispatchError}
        onConfirm={() => void handleDispatch()}
        onCancel={() => setConfirmDispatch(false)}
      />
    </div>
  )
}