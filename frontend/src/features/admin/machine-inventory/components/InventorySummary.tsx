import { Boxes } from 'lucide-react'

import type { InventoryStatus, InventorySummaryItem } from '../types/inventory.types'
import { inventoryStatusInfo, inventoryStatuses } from './inventoryStatus'

interface Props {
  summary: InventorySummaryItem[]
}

const quantityKey = {
  available: 'available_quantity',
  reserved: 'reserved_quantity',
  dispatched: 'dispatched_quantity',
  maintenance: 'maintenance_quantity',
  returned: 'returned_quantity',
} as const satisfies Record<InventoryStatus, keyof InventorySummaryItem>

export default function InventorySummary({ summary }: Props) {
  const counts = Object.fromEntries(
    inventoryStatuses.map((status) => [
      status,
      summary.reduce((sum, item) => sum + item[quantityKey[status]], 0),
    ])
  ) as Record<InventoryStatus, number>

  const total = summary.reduce((sum, item) => sum + item.total_quantity, 0)
  const percent = total > 0 ? Math.round((counts.available / total) * 100) : 0
  const segments = inventoryStatuses.filter((status) => counts[status] > 0)

  return (
    <section
      aria-labelledby="stock-heading"
      className="rounded-xl border border-line bg-card p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-brand-red/10 text-accent">
            <Boxes className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 id="stock-heading" className="font-semibold text-fg">
              Stock overview
            </h2>
            <p className="text-sm text-fg-muted">Physical machines in your warehouse</p>
          </div>
        </div>

        <p className="text-right">
          <span className="block text-3xl font-extrabold tabular-nums text-fg">
            {total.toLocaleString()}
          </span>
          <span className="text-xs text-fg-muted">machines in total</span>
        </p>
      </div>

      {total === 0 ? (
        <p className="mt-5 rounded-lg bg-surface-alt p-3 text-sm text-fg-muted">
          No machines have been registered yet.
        </p>
      ) : (
        <>
          <div aria-hidden="true" className="mt-5 flex h-3 gap-0.5 overflow-hidden rounded-full bg-surface-alt">
            {segments.map((status) => (
              <div
                key={status}
                className={`h-full ${inventoryStatusInfo[status].bar}`}
                style={{ width: `${(counts[status] / total) * 100}%` }}
              />
            ))}
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {inventoryStatuses.map((status) => (
              <div key={status}>
                <dt className="flex items-center gap-2 text-sm text-fg-muted">
                  <span
                    className={`h-2.5 w-2.5 shrink-0 rounded-full ${inventoryStatusInfo[status].bar}`}
                    aria-hidden="true"
                  />
                  {inventoryStatusInfo[status].label}
                </dt>
                <dd className="mt-1 text-2xl font-bold tabular-nums text-fg">
                  {counts[status].toLocaleString()}
                </dd>
              </div>
            ))}
          </dl>

          <p className="mt-5 border-t border-line pt-4 text-sm text-fg-muted">
            <span className="font-semibold text-fg">{percent}%</span> of your machines are available
            to reserve for new orders.
          </p>
        </>
      )}
    </section>
  )
}