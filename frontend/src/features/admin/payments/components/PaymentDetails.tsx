import { formatDateTime } from '../../../../utils/formatDate'

import type { AdminPayment } from '../types/payment.types'

const date = (value: string | null | undefined) => (value ? formatDateTime(value) : '—')

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-fg-muted">{label}</dt>
      <dd className="mt-0.5 break-all text-sm font-medium text-fg">{children}</dd>
    </div>
  )
}

export default function PaymentDetails({ payment }: { payment: AdminPayment }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <section aria-label="Transaction information">
        <h3 className="text-sm font-semibold text-fg">Transaction</h3>
        <dl className="mt-3 space-y-3">
          <Row label="Provider reference">
            <span className="font-mono text-xs">{payment.provider_reference}</span>
          </Row>
          <Row label="Transaction ID">
            <span className="font-mono text-xs">{payment.provider_transaction_id ?? 'Not available'}</span>
          </Row>
          <Row label="Confirmed">{date(payment.confirmed_at)}</Row>
        </dl>
      </section>

      <section aria-label="QR diagnostics">
        <h3 className="text-sm font-semibold text-fg">QR diagnostics</h3>
        <dl className="mt-3 space-y-3">
          <Row label="QR status">{payment.qr_status ?? 'Not applicable'}</Row>
          <Row label="QR payload saved">{payment.has_qr_message ? 'Yes' : 'No'}</Row>
          <Row label="QR error">{payment.qr_error_code ?? 'None'}</Row>
          <Row label="QR requested">{date(payment.qr_attempted_at)}</Row>
          <Row label="QR created">{date(payment.qr_created_at)}</Row>
          <Row label="QR error time">{date(payment.qr_error_at)}</Row>
        </dl>
      </section>

      <section aria-label="Failure information">
        <h3 className="text-sm font-semibold text-fg">Failure</h3>
        <p className="mt-3 text-sm leading-6 text-fg-muted">
          {payment.failure_reason ?? 'No failure recorded.'}
        </p>
      </section>
    </div>
  )
}