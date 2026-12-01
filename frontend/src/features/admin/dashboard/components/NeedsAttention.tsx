import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, ClipboardList, CreditCard, FileText, Package } from 'lucide-react'

import type { DashboardPendingTasks } from '../types/dashboard.types'

interface Props {
  tasks: DashboardPendingTasks
}

export default function NeedsAttention({ tasks }: Props) {
  const items = [
    {
      label: 'Enquiries to review',
      count: tasks.enquiries_to_review,
      description: 'New or under review',
      path: '/admin/enquiries',
      icon: ClipboardList,
    },
    {
      label: 'Quotations awaiting response',
      count: tasks.quotations_awaiting_response,
      description: 'Sent to customers',
      path: '/admin/quotations',
      icon: FileText,
    },
    {
      label: 'Orders awaiting payment',
      count: tasks.orders_awaiting_payment,
      description: 'Unpaid or payment pending',
      path: '/admin/orders',
      icon: CreditCard,
    },
    {
      label: 'Paid orders awaiting stock',
      count: tasks.paid_orders_awaiting_stock,
      description: 'Ready for stock reservation',
      path: '/admin/orders',
      icon: Package,
    },
  ]

  const total = items.reduce((sum, item) => sum + item.count, 0)

  if (total === 0) {
    return (
      <section
        aria-labelledby="attention-heading"
        className="flex items-start gap-4 rounded-xl border border-success-line bg-success-bg p-5"
      >
        <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-success" aria-hidden="true" />
        <div>
          <h2 id="attention-heading" className="font-semibold text-fg">
            You are all caught up
          </h2>
          <p className="mt-1 text-sm text-fg-muted">
            No enquiries, quotations or orders are waiting for action right now.
          </p>
        </div>
      </section>
    )
  }

  return (
    <section aria-labelledby="attention-heading">
      <div className="mb-4 flex items-center gap-3">
        <h2 id="attention-heading" className="text-lg font-bold text-fg">
          Needs your attention
        </h2>
        <span className="rounded-full bg-brand-red px-2.5 py-0.5 text-xs font-bold text-white">{total}</span>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {items.map(({ label, count, description, path, icon: Icon }) => {
          const hasWork = count > 0

          return (
            <li key={label}>
              <Link
                to={path}
                className={`group flex h-full flex-col rounded-xl border bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red ${
                  hasWork ? 'border-brand-red/40' : 'border-line'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-lg ${
                      hasWork ? 'bg-brand-red/10 text-accent' : 'bg-hover text-fg-muted'
                    }`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <ArrowRight
                    className="h-4 w-4 text-fg-muted transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </div>

                <p className="mt-4 text-sm font-medium text-fg-muted">{label}</p>
                <p
                  className={`mt-1 text-3xl font-extrabold tabular-nums ${
                    hasWork ? 'text-accent' : 'text-fg'
                  }`}
                >
                  {count.toLocaleString()}
                </p>
                <p className="mt-1 text-xs text-fg-muted">{hasWork ? description : 'Nothing waiting'}</p>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}