import { useEffect, useState } from 'react'
import { PackagePlus, Warehouse } from 'lucide-react'

import Button from '../../../../components/ui/Button'
import ErrorMessage from '../../../../components/ui/ErrorMessage'
import Skeleton from '../../../../components/ui/Skeleton'
import {
  getAvailableDeliveryReservations,
  assignDeliveryItems,
} from '../../../../services/api/deliveries.api'
import { getApiErrorMessage } from '../../../../utils/getApiErrorMessage'

import type { AvailableDeliveryReservation } from '../types/delivery.types'

interface Props {
  deliveryId: number
  orderId: number
  onAssigned: () => void
}

export default function AvailableReservations({ deliveryId, orderId, onAssigned }: Props) {
  // null means "not loaded yet"
  const [reservations, setReservations] = useState<AvailableDeliveryReservation[] | null>(null)
  const [selected, setSelected] = useState<number[]>([])
  const [loadError, setLoadError] = useState('')
  const [assignError, setAssignError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function loadReservations() {
      try {
        setLoadError('')

        const response = await getAvailableDeliveryReservations(orderId)
        if (cancelled) return

        setReservations(response.reservations)
        setSelected([])
      } catch {
        if (!cancelled) setLoadError('Unable to load available reserved machines.')
      }
    }

    void loadReservations()
    return () => {
      cancelled = true
    }
  }, [orderId, reloadKey])

  function toggleReservation(id: number) {
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    )
  }

  function toggleAll() {
    if (!reservations) return

    setSelected((current) =>
      current.length === reservations.length ? [] : reservations.map((item) => item.reservation_id)
    )
  }

  async function handleAssign() {
    if (selected.length === 0) return

    try {
      setSubmitting(true)
      setAssignError('')

      await assignDeliveryItems(deliveryId, { reservation_ids: selected })

      // Fetch the list again, so machines that were just assigned disappear from it
      setReloadKey((key) => key + 1)
      onAssigned()
    } catch (err) {
      setAssignError(
        getApiErrorMessage(err, 'Unable to assign the selected machines. Please refresh and try again.')
      )
    } finally {
      setSubmitting(false)
    }
  }

  const allSelected = reservations !== null && reservations.length > 0 && selected.length === reservations.length

  return (
    <section
      aria-labelledby="reservations-heading"
      className="rounded-xl border border-line bg-card p-5 shadow-sm sm:p-6"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-red/10 text-accent">
          <PackagePlus className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 id="reservations-heading" className="font-semibold text-fg">
            Assign reserved machines
          </h2>
          <p className="mt-0.5 text-sm text-fg-muted">Select the machines that belong in this shipment.</p>
        </div>
      </div>

      <div className="mt-5">
        {reservations === null && !loadError && (
          <div role="status" aria-label="Loading reserved machines">
            <Skeleton className="h-32 rounded-lg" />
          </div>
        )}

        {loadError && reservations === null && (
          <ErrorMessage
            title="Unable to load reserved machines"
            message={loadError}
            onRetry={() => setReloadKey((key) => key + 1)}
          />
        )}

        {reservations !== null && reservations.length === 0 && (
          <p className="rounded-lg bg-surface-alt p-4 text-sm text-fg-muted">
            No unassigned reserved machines are available for this order.
          </p>
        )}

        {reservations !== null && reservations.length > 0 && (
          <div className="overflow-hidden rounded-lg border border-line">
            <label className="flex cursor-pointer items-center gap-4 border-b border-line bg-surface-alt px-4 py-3 text-sm font-medium text-fg">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={toggleAll}
                className="h-4 w-4 shrink-0 accent-brand-red"
              />
              Select all ({reservations.length})
            </label>

            <ul className="divide-y divide-line">
              {reservations.map((reservation) => {
                const checked = selected.includes(reservation.reservation_id)

                return (
                  <li key={reservation.reservation_id}>
                    <label
                      className={`flex cursor-pointer items-center gap-4 px-4 py-3 transition-colors hover:bg-hover/60 ${
                        checked ? 'bg-brand-red/5' : ''
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleReservation(reservation.reservation_id)}
                        className="h-4 w-4 shrink-0 accent-brand-red"
                      />

                      <span className="min-w-0 flex-1">
                        <span className="block font-mono text-sm font-semibold text-fg">
                          {reservation.serial_number}
                        </span>
                        <span className="block text-sm text-fg-muted">{reservation.machine_model_name}</span>
                      </span>

                      <span className="hidden items-center gap-1.5 text-xs text-fg-muted sm:inline-flex">
                        <Warehouse className="h-3.5 w-3.5" aria-hidden="true" />
                        {reservation.warehouse_name}
                      </span>
                    </label>
                  </li>
                )
              })}
            </ul>
          </div>
        )}

        {assignError && (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-danger-line bg-danger-bg px-4 py-3 text-sm text-danger"
          >
            {assignError}
          </p>
        )}

        {reservations !== null && reservations.length > 0 && (
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-fg-muted" aria-live="polite">
              <span className="font-semibold text-fg">{selected.length}</span>{' '}
              {selected.length === 1 ? 'machine' : 'machines'} selected
            </p>

            <Button
              onClick={() => void handleAssign()}
              loading={submitting}
              loadingText="Assigning..."
              disabled={selected.length === 0}
            >
              Assign selected machines
            </Button>
          </div>
        )}
      </div>
    </section>
  )
}