import { Fragment, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'

import Button from '../../../../components/ui/Button'
import StatusBadge from '../../../../components/ui/StatusBadge'
import { formatDateTime } from '../../../../utils/formatDate'
import { formatPaisa } from '../../../../utils/quotationFormatters'
import { getRecordStatus } from '../../../../utils/recordStatus'

import type { AdminPayment } from '../types/payment.types'
import { hasUncertainQr, providerLabel } from '../paymentStatus'
import PaymentDetails from './PaymentDetails'

interface Props {
  payments: AdminPayment[]
}

function PaymentStatus({ payment }: { payment: AdminPayment }) {
  const { label, tone } = getRecordStatus(payment.status)

  return (
    <span className="inline-flex flex-col items-start gap-1.5">
      <StatusBadge tone={tone}>{label}</StatusBadge>
      {hasUncertainQr(payment) && <StatusBadge tone="warning">QR uncertain</StatusBadge>}
    </span>
  )
}

function ProviderText({ payment }: { payment: AdminPayment }) {
  return (
    <>
      {providerLabel(payment.provider)}
      {payment.payment_method && (
        <span className="block text-xs capitalize text-fg-muted">
          {payment.payment_method.replaceAll('_', ' ')}
        </span>
      )}
    </>
  )
}

function DetailsToggle({
  payment,
  expanded,
  onToggle,
}: {
  payment: AdminPayment
  expanded: boolean
  onToggle: () => void
}) {
  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={onToggle}
      aria-expanded={expanded}
      aria-controls={`payment-details-${payment.id}`}
      aria-label={`${expanded ? 'Hide' : 'Show'} details for payment ${payment.id}`}
    >
      {expanded ? 'Hide' : 'Details'}
      <ChevronDown
        className={`h-4 w-4 transition-transform ${expanded ? 'rotate-180' : ''}`}
        aria-hidden="true"
      />
    </Button>
  )
}

export default function PaymentsTable({ payments }: Props) {
  const [expandedId, setExpandedId] = useState<number | null>(null)

  const toggle = (id: number) => setExpandedId((current) => (current === id ? null : id))

  return (
    <>
      {/* Phones: cards */}
      <ul className="space-y-3 md:hidden">
        {payments.map((payment) => {
          const expanded = expandedId === payment.id

          return (
            <li key={payment.id} className="rounded-xl border border-line bg-card p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-fg">Payment #{payment.id}</p>
                  <p className="text-xs text-fg-muted">{providerLabel(payment.provider)}</p>
                </div>
                <PaymentStatus payment={payment} />
              </div>

              <p className="mt-3 text-xl font-bold tabular-nums text-fg">
                {formatPaisa(payment.amount_paisa)}
              </p>

              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-fg-muted">Customer</dt>
                  <dd className="text-right font-medium text-fg">{payment.customer_name}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-fg-muted">Order</dt>
                  <dd>
                    <Link
                      to={`/admin/orders/${payment.order_id}`}
                      className="font-mono text-accent hover:underline"
                    >
                      {payment.order_number}
                    </Link>
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-fg-muted">Initiated</dt>
                  <dd className="text-fg">{formatDateTime(payment.initiated_at)}</dd>
                </div>
              </dl>

              <div className="mt-4 border-t border-line pt-3">
                <DetailsToggle payment={payment} expanded={expanded} onToggle={() => toggle(payment.id)} />
              </div>

              {expanded && (
                <div id={`payment-details-${payment.id}`} className="mt-4 rounded-lg bg-surface-alt p-4">
                  <PaymentDetails payment={payment} />
                </div>
              )}
            </li>
          )
        })}
      </ul>

      {/* Tablet and desktop: table */}
      <div className="hidden overflow-hidden rounded-xl border border-line bg-card shadow-sm md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <caption className="sr-only">Payments</caption>
            <thead className="border-b border-line bg-surface-alt text-xs text-fg-muted">
              <tr>
                <th scope="col" className="px-5 py-3 font-semibold">Payment</th>
                <th scope="col" className="px-5 py-3 font-semibold">Customer</th>
                <th scope="col" className="px-5 py-3 font-semibold">Order</th>
                <th scope="col" className="px-5 py-3 text-right font-semibold">Amount</th>
                <th scope="col" className="px-5 py-3 font-semibold">Status</th>
                <th scope="col" className="px-5 py-3 font-semibold">Initiated</th>
                <th scope="col" className="px-5 py-3 text-right font-semibold">
                  <span className="sr-only">Details</span>
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-line">
              {payments.map((payment) => {
                const expanded = expandedId === payment.id

                return (
                  <Fragment key={payment.id}>
                    <tr className="transition-colors hover:bg-hover/60">
                      <td className="px-5 py-3">
                        <p className="font-semibold text-fg">#{payment.id}</p>
                        <p className="text-xs text-fg-muted">
                          <ProviderText payment={payment} />
                        </p>
                      </td>

                      <td className="px-5 py-3">
                        <p className="font-medium text-fg">{payment.customer_name}</p>
                        <p className="break-all text-xs text-fg-muted">{payment.customer_email}</p>
                      </td>

                      <td className="px-5 py-3">
                        <Link
                          to={`/admin/orders/${payment.order_id}`}
                          className="font-mono text-accent hover:underline"
                        >
                          {payment.order_number}
                        </Link>
                      </td>

                      <td className="px-5 py-3 text-right font-semibold tabular-nums text-fg">
                        {formatPaisa(payment.amount_paisa)}
                      </td>

                      <td className="px-5 py-3">
                        <PaymentStatus payment={payment} />
                      </td>

                      <td className="whitespace-nowrap px-5 py-3 text-fg-muted">
                        {formatDateTime(payment.initiated_at)}
                      </td>

                      <td className="px-5 py-3 text-right">
                        <DetailsToggle payment={payment} expanded={expanded} onToggle={() => toggle(payment.id)} />
                      </td>
                    </tr>

                    {expanded && (
                      <tr id={`payment-details-${payment.id}`}>
                        <td colSpan={7} className="bg-surface-alt px-5 py-5">
                          <PaymentDetails payment={payment} />
                        </td>
                      </tr>
                    )}
                  </Fragment>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}