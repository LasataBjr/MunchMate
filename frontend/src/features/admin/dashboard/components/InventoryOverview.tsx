import { Link } from 'react-router-dom'
import { ArrowRight, Boxes } from 'lucide-react'

interface Props {
  total: number
  available: number
}

export default function InventoryOverview({ total, available }: Props) {
  const unavailable = Math.max(total - available, 0)
  const percent = total > 0 ? Math.round((available / total) * 100) : 0

  return (
    <section
      aria-labelledby="inventory-heading"
      className="rounded-xl border border-line bg-card p-5 shadow-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-red/10 text-accent">
            <Boxes className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 id="inventory-heading" className="font-semibold text-fg">
              Inventory
            </h2>
            <p className="text-sm text-fg-muted">Machine stock summary</p>
          </div>
        </div>
      </div>

      {total === 0 ? (
        <p className="mt-5 rounded-lg bg-surface-alt p-3 text-sm text-fg-muted">
          No machines have been added to inventory yet.
        </p>
      ) : (
        <>
          <div className="mt-5 flex items-baseline justify-between gap-3">
            <p className="text-3xl font-extrabold tabular-nums text-fg">
              {available.toLocaleString()}
              <span className="ml-1 text-base font-medium text-fg-muted">
                of {total.toLocaleString()} available
              </span>
            </p>
            <span className="text-sm font-semibold tabular-nums text-fg">{percent}%</span>
          </div>

          <div
            role="progressbar"
            aria-label="Available machines"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="mt-3 h-2.5 overflow-hidden rounded-full bg-surface-alt"
          >
            <div className="h-full rounded-full bg-success transition-all" style={{ width: `${percent}%` }} />
          </div>

          <p className="mt-3 text-sm text-fg-muted">
            {unavailable.toLocaleString()} {unavailable === 1 ? 'machine is' : 'machines are'} reserved,
            dispatched or otherwise not available.
          </p>
        </>
      )}

      <Link
        to="/admin/inventory"
        className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
      >
        Manage inventory
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </section>
  )
}