import { useState } from 'react'
import { CheckCircle2, Package } from 'lucide-react'

import Button from '../../../../components/ui/Button'
import ConfirmDialog from '../../../../components/ui/ConfirmDialog'
import RecordTable, { type RecordColumn } from '../../../../components/ui/RecordTable'
import { markDeliveryItemDelivered } from '../../../../services/api/deliveries.api'
import { getApiErrorMessage } from '../../../../utils/getApiErrorMessage'

import type { AdminDeliveryItem } from '../types/delivery.types'
import DeliveryStatusBadge from './DeliveryStatusBadge'

interface Props {
  items: AdminDeliveryItem[]
  deliveryStatus: string
  onUpdated: () => void
}

export default function DeliveryItemsTable({ items, deliveryStatus, onUpdated }: Props) {
  const [confirmItem, setConfirmItem] = useState<AdminDeliveryItem | null>(null)
  const [updating, setUpdating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleDelivered() {
    if (!confirmItem) return

    try {
      setUpdating(true)
      setError(null)

      await markDeliveryItemDelivered(confirmItem.id)

      setConfirmItem(null)
      onUpdated()
    } catch (err) {
      setError(
        getApiErrorMessage(err, 'Unable to update delivery item. Please refresh and try again.')
      )
    } finally {
      setUpdating(false)
    }
  }

  const deliveredCount = items.filter((item) => item.status === 'delivered').length
  const canMarkDelivered = ['dispatched', 'partially_delivered'].includes(deliveryStatus)

  const columns: RecordColumn<AdminDeliveryItem>[] = [
    {
      key: 'serial',
      header: 'Serial number',
      render: (item) => <span className="font-mono">{item.serial_number}</span>,
    },
    {
      key: 'machine',
      header: 'Machine',
      render: (item) => item.machine_model_name || `Machine #${item.machine_model_id}`,
    },
    { key: 'status', header: 'Status', render: (item) => <DeliveryStatusBadge status={item.status} /> },
    {
      key: 'action',
      header: 'Action',
      align: 'right',
      render: (item) => {
        if (item.status === 'dispatched' && canMarkDelivered) {
          return (
            <Button
              size="sm"
              onClick={() => {
                setError(null)
                setConfirmItem(item)
              }}
              aria-label={`Mark ${item.serial_number} as delivered`}
            >
              Mark delivered
            </Button>
          )
        }

        if (item.status === 'delivered') {
          return (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-success">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Delivered
            </span>
          )
        }

        return <span className="text-xs text-fg-muted">Awaiting dispatch</span>
      },
    },
  ]

  return (
    <section
      aria-labelledby="items-heading"
      className="rounded-xl border border-line bg-card p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-red/10 text-accent">
            <Package className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 id="items-heading" className="font-semibold text-fg">
            Machines in this delivery
          </h2>
        </div>

        {items.length > 0 && (
          <span className="rounded-full bg-hover px-3 py-1 text-xs font-semibold tabular-nums text-fg-muted">
            {deliveredCount} of {items.length} delivered
          </span>
        )}
      </div>

      <div className="mt-5">
        {items.length === 0 ? (
          <p className="rounded-lg bg-surface-alt p-4 text-sm text-fg-muted">
            No machines have been assigned to this delivery yet.
          </p>
        ) : (
          <RecordTable
            caption="Machines in this delivery"
            columns={columns}
            rows={items}
            getKey={(item) => item.id}
          />
        )}
      </div>

      <ConfirmDialog
        open={confirmItem !== null}
        title="Mark this machine as delivered?"
        description={
          confirmItem
            ? `Confirm that ${confirmItem.serial_number} has been delivered to the customer.`
            : ''
        }
        confirmLabel="Mark delivered"
        loadingLabel="Updating..."
        loading={updating}
        error={error}
        onConfirm={() => void handleDelivered()}
        onCancel={() => setConfirmItem(null)}
      />
    </section>
  )
}