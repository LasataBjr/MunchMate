
import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import { isAxiosError } from 'axios'
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Info,
  Loader2,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react'

import Button, { buttonStyles } from '../../../../components/ui/Button'
import {
  checkPaymentStatus,
  getPaymentQr,
  initiateFonepayPayment,
} from '../../../../services/api/payment.api'
import { formatOrderAmount } from '../../../../utils/orderFormatters'

import type { MyOrderListItem } from '../../orders/types/order.types'

interface Props {
  orders: MyOrderListItem[]
  onClose: () => void
  onChanged: () => void
  existingPaymentId?: number
  amountPaidBeforePaisa?: number
}

type Step =
  | { kind: 'choose' }
  | { kind: 'loading'; order: MyOrderListItem }
  | {
      kind: 'qr'
      order: MyOrderListItem
      paymentId: number
      amountPaisa: number
      amountPaidBeforePaisa: number
      qrMessage: string
      reference: string
    }
  | {
      kind: 'paid'
      order: MyOrderListItem
      amountPaisa: number
      amountPaidTotalPaisa: number
      remainingAmountPaisa: number
    }
  | {
      kind: 'error'
      order: MyOrderListItem
      message: string
      action: 'history' | 'contact' | 'retry'
    }

const CHECK_EVERY_MS = 10_000
const MAX_AUTO_CHECKS = 30

export default function PaymentQrDialog({
  orders,
  onClose,
  onChanged,
  existingPaymentId,
  amountPaidBeforePaisa = 0,
}: Props) {
  const titleId = useId()
  const dialogRef = useRef<HTMLDialogElement>(null)

  const mountedRef = useRef(false)
  const startedRef = useRef(false)
  const checkingRef = useRef(false)
  const session = useRef(0)

  const [step, setStep] = useState<Step>(() =>
    orders.length === 1
      ? { kind: 'loading', order: orders[0] }
      : { kind: 'choose' }
  )

  const [checking, setChecking] = useState(false)
  const [autoPaused, setAutoPaused] = useState(false)
  const [note, setNote] = useState<string | null>(null)

  useEffect(() => {
    mountedRef.current = true

    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()

    document.body.style.overflow = 'hidden'

    return () => {
      mountedRef.current = false
      document.body.style.overflow = ''
    }
  }, [])

  useEffect(() => {
    if (startedRef.current) return
    startedRef.current = true

    if (existingPaymentId && orders.length === 1) {
      void loadExistingQr(orders[0], existingPaymentId)
    } else if (orders.length === 1) {
      void start(orders[0])
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function loadExistingQr(
    order: MyOrderListItem,
    paymentId: number
  ) {
    const id = ++session.current

    setStep({ kind: 'loading', order })
    setNote(null)
    setAutoPaused(false)

    try {
      const response = await getPaymentQr(paymentId)

      if (!mountedRef.current || id !== session.current) return

      const payment = response.payment

      if (!payment.qr_message?.trim()) {
        throw new Error('The saved QR code is unavailable.')
      }

      setStep({
        kind: 'qr',
        order,
        paymentId: payment.id,
        amountPaisa: payment.amount_paisa,
        amountPaidBeforePaisa,
        qrMessage: payment.qr_message,
        reference: `Order ${payment.order_number}`,
      })
    } catch (err) {
      if (!mountedRef.current || id !== session.current) return

      const message =
        isAxiosError(err) && err.response?.status === 409
          ? 'This payment QR is no longer available. Please check its payment status.'
          : 'We could not retrieve your existing QR code. Please try again later.'

      setStep({
        kind: 'error',
        order,
        action: 'history',
        message,
      })
    }
  }

  async function start(order: MyOrderListItem) {
    const id = ++session.current

    setStep({ kind: 'loading', order })
    setNote(null)
    setAutoPaused(false)

    try {
      const response = await initiateFonepayPayment(order.id)

      if (!mountedRef.current || id !== session.current) return

      const payment = response.payment

      if (!payment?.qr_message?.trim()) {
        throw new Error('Fonepay did not return a QR payload.')
      }

      setStep({
        kind: 'qr',
        order,
        paymentId: payment.id,
        amountPaisa: payment.amount_paisa,
        amountPaidBeforePaisa,
        qrMessage: payment.qr_message,
        reference: payment.provider_reference,
      })

      onChanged()
    } catch (err) {
      if (!mountedRef.current || id !== session.current) return

      const code = isAxiosError(err) ? err.response?.data?.message : undefined

      if (code === 'OUT_OF_STOCK') {
        setStep({
          kind: 'error',
          order,
          action: 'retry',
          message: 'This order is out of stock right now. You have not been charged. Try again when stock becomes available.',
        })
        return
      }

      if (
        code === 'FONEPAY_NOT_CONFIGURED' ||
        code === 'PAYMENT_PROVIDER_UNAVAILABLE'
      ) {
        setStep({
          kind: 'error',
          order,
          action: 'contact',
          message: 'Grab24 cannot issue a Fonepay QR right now. Contact Grab24 with your order number for payment assistance.',
        })
        return
      }

      const conflict = isAxiosError(err) && err.response?.status === 409

      setStep({
        kind: 'error',
        order,
        action: conflict ? 'history' : 'retry',
        message: conflict
          ? 'A payment request already exists for this order or is still being processed.'
          : 'We could not get the Fonepay QR code. Please try again in a moment.',
      })
    }
  }

  async function check(paymentId: number, manual: boolean) {
    if (checkingRef.current) return

    checkingRef.current = true
    const id = session.current

    if (manual) {
      setChecking(true)
      setNote(null)
    }

    try {
      const response = await checkPaymentStatus(paymentId)

      if (!mountedRef.current || id !== session.current) return

      if (response.payment_status === 'successful') {
        setStep((previous) => {
          if (previous.kind !== 'qr') return previous

          const amountPaidTotalPaisa =
            previous.amountPaidBeforePaisa + previous.amountPaisa

          return {
            kind: 'paid',
            order: previous.order,
            amountPaisa: previous.amountPaisa,
            amountPaidTotalPaisa,
            remainingAmountPaisa: Math.max(
              0,
              previous.order.total_amount_paisa - amountPaidTotalPaisa
            ),
          }
        })

        onChanged()
      } else if (response.payment_status === 'expired' || response.payment_status === 'failed') {
        const expired = response.payment_status === 'expired'
        setStep((previous) => previous.kind === 'qr' ? {
          kind: 'error',
          order: previous.order,
          action: expired ? 'retry' : 'history',
          message: expired
            ? 'Fonepay confirmed that this QR expired. If you already paid, contact Grab24 before trying again.'
            : 'This payment failed. Review your payment history before trying again.',
        } : previous)
        onChanged()
      } else if (manual || response.verification_required) {
        setNote(
          response.verification_required
            ? 'Fonepay has not confirmed the final result yet. Your payment stays pending.'
            : 'We have not received the payment yet. If you have just paid, wait a moment and check again.'
        )
      }
    } catch {
      if (!mountedRef.current || id !== session.current) return

      setAutoPaused(true)
      setNote(
        'We could not verify the payment with Fonepay right now. Your payment status has not been changed. You can check again in a moment.'
      )
    } finally {
      checkingRef.current = false
      if (mountedRef.current) setChecking(false)
    }
  }

  const qrPaymentId = step.kind === 'qr' ? step.paymentId : null

  useEffect(() => {
    if (qrPaymentId === null || autoPaused) return

    let attempts = 0

    const timer = window.setInterval(() => {
      attempts += 1

      if (attempts > MAX_AUTO_CHECKS) {
        window.clearInterval(timer)
        setAutoPaused(true)
        return
      }

      void check(qrPaymentId, false)
    }, CHECK_EVERY_MS)

    return () => window.clearInterval(timer)

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qrPaymentId, autoPaused])

  function backToList() {
    session.current += 1
    setNote(null)
    setAutoPaused(false)
    setStep({ kind: 'choose' })
  }

  const subtitle =
    step.kind === 'choose'
      ? 'Choose the order you want to pay for.'
      : step.kind === 'paid'
        ? 'Your payment has been verified.'
        : step.kind === 'loading'
          ? `Order ${step.order.order_number}`
          : step.order.order_number

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-line bg-card p-0 text-fg shadow-xl backdrop:bg-black/60"
    >
      <div className="max-h-[90vh] overflow-y-auto p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-brand-red/10 text-accent">
              <CreditCard className="h-5 w-5" aria-hidden="true" />
            </span>

            <div>
              <h2 id={titleId} className="text-lg font-bold text-fg">
                Pay with Fonepay
              </h2>
              <p className="mt-0.5 font-mono text-sm text-fg-muted">
                {subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-md p-1.5 text-fg-muted transition-colors hover:bg-hover hover:text-fg focus-visible:outline-2 focus-visible:outline-brand-red"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {step.kind === 'choose' && (
          <div className="mt-5">
            {orders.length === 0 ? (
              <p className="rounded-lg bg-surface-alt p-4 text-sm text-fg-muted">
                You have no orders awaiting payment.
              </p>
            ) : (
              <ul className="space-y-3">
                {orders.map((order) => (
                  <li
                    key={order.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-line p-4"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-sm font-semibold text-fg">
                        {order.order_number}
                      </p>
                      <p className="text-lg font-bold tabular-nums text-fg">
                        {formatOrderAmount(order.total_amount_paisa)}
                      </p>
                    </div>

                    <Button size="sm" onClick={() => void start(order)}>
                      Pay
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {step.kind === 'loading' && (
          <div role="status" className="flex flex-col items-center py-12 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-accent" aria-hidden="true" />
            <p className="mt-4 font-medium text-fg">
              Preparing your payment...
            </p>
            <p className="mt-1 max-w-xs text-sm text-fg-muted">
              {existingPaymentId
                ? 'Retrieving your existing QR code.'
                : 'Requesting a QR code from Fonepay. This can take a few seconds.'}
            </p>
          </div>
        )}

        {step.kind === 'qr' && (
          <div className="mt-5">
            <div className="flex flex-col items-center">
              <div className="rounded-xl border border-line bg-white p-3">
                <QRCodeSVG
                  value={step.qrMessage}
                  size={224}
                  level="M"
                  marginSize={2}
                  title={`Fonepay payment QR for ${step.order.order_number}`}
                />
              </div>

              <p className="mt-5 text-sm text-fg-muted">
                {step.amountPaidBeforePaisa > 0
                  ? 'Remaining balance payment'
                  : '50% advance payment'}
              </p>
              <p className="text-3xl font-extrabold tabular-nums text-accent">
                {formatOrderAmount(step.amountPaisa)}
              </p>
              <p className="mt-2 break-all text-center font-mono text-xs text-fg-muted">
                Reference: {step.reference}
              </p>
            </div>

            <ol className="mt-5 list-inside list-decimal space-y-1 rounded-xl bg-surface-alt p-4 text-sm text-fg-muted">
              <li>Open your banking app and choose scan QR.</li>
              <li>Scan this code and confirm the payment.</li>
              <li>Come back here. We will confirm it for you.</li>
            </ol>

            <div aria-live="polite" className="mt-4 min-h-6 text-sm">
              {!autoPaused && !checking && !note && (
                <p className="flex items-center justify-center gap-2 text-fg-muted">
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Waiting for Fonepay confirmation…
                </p>
              )}

              {note && (
                <p className="flex items-start gap-2 rounded-lg border border-line bg-surface p-3 text-fg-muted">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  {note}
                </p>
              )}
              {autoPaused && !note && <p className="text-fg-muted">Automatic checks paused. Check status when you’re ready.</p>}
            </div>

            <div className="mt-4 flex flex-col gap-2">
              <Button
                fullWidth
                loading={checking}
                loadingText="Checking..."
                onClick={() => void check(step.paymentId, true)}
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                I have paid, check status
              </Button>

              {orders.length > 1 && (
                <Button variant="ghost" fullWidth onClick={backToList}>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Choose another order
                </Button>
              )}
            </div>

            <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-fg-muted">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              Your payment is recorded only after Fonepay confirms it.
            </p>
          </div>
        )}

        {step.kind === 'paid' && (
          <div role="status" className="flex flex-col items-center py-8 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-success-bg text-success">
              <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
            </span>

            <h3 className="mt-5 text-xl font-extrabold text-fg">
              {step.remainingAmountPaisa === 0
                ? 'Order fully paid'
                : 'Advance payment received'}
            </h3>

            <p className="mt-1 text-2xl font-extrabold tabular-nums text-accent">
              {formatOrderAmount(step.amountPaisa)}
            </p>

            <p className="mt-3 max-w-xs text-sm text-fg-muted">
              {step.remainingAmountPaisa === 0
                ? `Your payment for order ${step.order.order_number} is complete. Thank you!`
                : `Your advance payment for order ${step.order.order_number} has been confirmed.`}
            </p>

            {step.remainingAmountPaisa > 0 && (
              <div className="mt-5 w-full rounded-xl border border-line bg-surface-alt p-4 text-left">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-fg-muted">Order total</span>
                  <span className="font-semibold tabular-nums text-fg">
                    {formatOrderAmount(step.order.total_amount_paisa)}
                  </span>
                </div>

                <div className="mt-2 flex items-center justify-between gap-3 text-sm">
                  <span className="text-fg-muted">Paid so far</span>
                  <span className="font-semibold tabular-nums text-fg">
                    {formatOrderAmount(step.amountPaidTotalPaisa)}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3">
                  <span className="text-sm font-semibold text-fg">
                    Remaining balance
                  </span>
                  <span className="text-lg font-extrabold tabular-nums text-accent">
                    {formatOrderAmount(step.remainingAmountPaisa)}
                  </span>
                </div>
              </div>
            )}

            <Button className="mt-6" onClick={onClose}>
              Done
            </Button>
          </div>
        )}

        {step.kind === 'error' && (
          <div className="mt-5">
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-danger-line bg-danger-bg p-4 text-sm"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden="true" />
              <div>
                <p className="text-fg">{step.message}</p>

                {step.action === 'history' && (
                  <p className="mt-2 text-fg-muted">
                    Please do not request another QR for this order. Check your payment history, or contact us if you have already paid.
                  </p>
                )}
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-2">
              {step.action === 'history' ? (
                <>
                  <Link to="/customer/payments" onClick={onClose} className={`${buttonStyles()} w-full`}>
                    View payment history
                  </Link>
                  <Link to="/contact" className={`${buttonStyles({ variant: 'secondary' })} w-full`}>
                    Contact us
                  </Link>
                </>
              ) : step.action === 'contact' ? (
                <Link to="/contact" className={`${buttonStyles()} w-full`}>
                  Contact Grab24
                </Link>
              ) : (
                <>
                  <Button fullWidth onClick={() => void start(step.order)}>Try again</Button>
                  <Link to="/contact" className={`${buttonStyles({ variant: 'secondary' })} w-full`}>Contact Grab24</Link>
                </>
              )}

              {orders.length > 1 && (
                <Button variant="ghost" fullWidth onClick={backToList}>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Choose another order
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </dialog>
  )
}
