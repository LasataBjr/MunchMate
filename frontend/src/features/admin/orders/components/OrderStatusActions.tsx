import { useState } from 'react'
import { CheckCircle2, Play, XCircle } from 'lucide-react'

import Button from '../../../../components/ui/Button'
import ConfirmDialog from '../../../../components/ui/ConfirmDialog'

import type { AdminOrder, OrderStatus } from '../types/order.types'

interface Props {
  order: AdminOrder
  loading: boolean
  // Must throw an Error with a readable message when the update fails
  onStatusChange: (status: OrderStatus) => Promise<void>
}

export default function OrderStatusActions({ order, loading, onStatusChange }: Props) {
  const [error, setError] = useState<string | null>(null)
  const [confirmCancel, setConfirmCancel] = useState(false)

  const canCancel =
    (order.status === 'confirmed' || order.status === 'processing') &&
    order.payment_status === 'unpaid'

  const fullyDelivered = order.fulfillment_status === 'delivered'

  async function run(status: OrderStatus): Promise<boolean> {
    setError(null)

    try {
      await onStatusChange(status)
      return true
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update the order. Please try again.')
      return false
    }
  }

  async function handleCancel() {
    const ok = await run('cancelled')
    if (ok) setConfirmCancel(false)
  }

  if (order.status === 'completed') {
    return (
      <p className="flex items-center gap-2 text-sm font-medium text-success">
        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
        This order is completed. No further actions are available.
      </p>
    )
  }

  if (order.status === 'cancelled') {
    return (
      <p className="flex items-center gap-2 text-sm font-medium text-fg-muted">
        <XCircle className="h-4 w-4" aria-hidden="true" />
        This order has been cancelled. No further actions are available.
      </p>
    )
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {order.status === 'confirmed' && (
          <Button disabled={loading} loading={loading} onClick={() => void run('processing')}>
            <Play className="h-4 w-4" aria-hidden="true" />
            Start processing
          </Button>
        )}

        {order.status === 'processing' && (
          <Button
            disabled={loading || !fullyDelivered}
            loading={loading}
            onClick={() => void run('completed')}
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Mark completed
          </Button>
        )}

        {canCancel && (
          <Button
            variant="danger"
            disabled={loading}
            onClick={() => {
              setError(null)
              setConfirmCancel(true)
            }}
          >
            <XCircle className="h-4 w-4" aria-hidden="true" />
            Cancel order
          </Button>
        )}
      </div>

      {order.status === 'processing' && !fullyDelivered && (
        <p className="mt-3 text-sm text-fg-muted">
          The order can be marked completed once every machine has been delivered.
        </p>
      )}

      {!canCancel && (
        <p className="mt-3 text-sm text-fg-muted">An order can only be cancelled while it is unpaid.</p>
      )}

      {error && !confirmCancel && (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-danger-line bg-danger-bg px-4 py-3 text-sm text-danger"
        >
          {error}
        </p>
      )}

      <ConfirmDialog
        open={confirmCancel}
        tone="danger"
        title="Cancel this order?"
        description={`Order ${order.order_number} will be cancelled. This cannot be undone.`}
        confirmLabel="Cancel order"
        loadingLabel="Cancelling..."
        loading={loading}
        error={error}
        onConfirm={() => void handleCancel()}
        onCancel={() => setConfirmCancel(false)}
      />
    </div>
  )
}