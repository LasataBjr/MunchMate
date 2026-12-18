
import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'

import {
  AlertCircle,
  Clock,
  CreditCard,
  Info,
  RefreshCw,
  SearchX,
  ShieldCheck,
} from 'lucide-react'

import Button, { buttonStyles } from '../../../components/ui/Button'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorMessage from '../../../components/ui/ErrorMessage'
import FilterChips from '../../../components/ui/FilterChips'
import Skeleton from '../../../components/ui/Skeleton'
import { useDelayedVisible } from '../../../hooks/useDelayedVisible'
import { usePageTitle } from '../../../utils/usePageTitle'

import {
  checkPaymentStatus,
  getMyPayments,
} from '../../../services/api/payment.api'

import { getMyOrders } from '../../../services/api/orders.api'

import type { MyOrderListItem } from '../orders/types/order.types'
import type { CustomerPayment, PaymentFilter } from './types/payment.types'

import PaymentCard from './components/PaymentCard'
import PaymentQrDialog from './components/PaymentQrDialog'

import {
  matchesPaymentFilter,
  paymentFilterLabels,
} from './paymentStatus'

const filters = Object.keys(paymentFilterLabels) as PaymentFilter[]

function formatNpr(amountPaisa: number) {
  return `NPR ${(amountPaisa / 100).toLocaleString('en-NP', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

export default function MyPaymentsPage() {
  usePageTitle('My payments')
  const [searchParams] = useSearchParams()
  const requestedOrderId = Number(searchParams.get('order'))

  const [payments, setPayments] = useState<CustomerPayment[] | null>(null)
  const [orders, setOrders] = useState<MyOrderListItem[] | null>(null)

  const [error, setError] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  const [filter, setFilter] = useState<PaymentFilter>('all')

  const [checkingPaymentId, setCheckingPaymentId] = useState<number | null>(null)

  const [checkMessage, setCheckMessage] = useState<string | null>(null)
  const [checkError, setCheckError] = useState<string | null>(null)

  const [paymentOrder, setPaymentOrder] = useState<MyOrderListItem | null>(null)
  const [selectedExistingPaymentId, setSelectedExistingPaymentId] =
    useState<number | null>(null)

  useEffect(() => {
    let cancelled = false

    async function loadData() {
      try {
        setError(null)

        const [paymentResponse, orderResponse] = await Promise.all([
          getMyPayments(),
          getMyOrders(),
        ])

        if (!cancelled) {
          setPayments(paymentResponse.payments)
          setOrders(orderResponse.orders)
        }
      } catch {
        if (!cancelled) {
          setError(
            'We could not load your payment information. Please try again.'
          )
        }
      } finally {
        if (!cancelled) {
          setRefreshing(false)
        }
      }
    }

    void loadData()

    return () => {
      cancelled = true
    }
  }, [reloadKey])

  function reload() {
    setRefreshing(true)
    setReloadKey((key) => key + 1)
  }

  function openPaymentDialog(order: MyOrderListItem) {
    setSelectedExistingPaymentId(null)
    setPaymentOrder(order)
  }

  function openExistingPaymentQr(
    order: MyOrderListItem,
    paymentId: number
  ) {
    setSelectedExistingPaymentId(paymentId)
    setPaymentOrder(order)
  }

  async function handleCheckStatus(paymentId: number) {
    try {
      setCheckingPaymentId(paymentId)
      setCheckMessage(null)
      setCheckError(null)

      const response = await checkPaymentStatus(paymentId)

      if (response.payment_status === 'successful') {
        setCheckMessage('Payment confirmed successfully.')
      } else if (response.payment_status === 'expired') {
        setCheckMessage('This QR expired. If you already paid, contact Grab24 before requesting another QR.')
      } else if (response.payment_status === 'failed') {
        setCheckMessage('This payment failed. Contact Grab24 if you were charged.')
      } else if (response.verification_required) {
        setCheckMessage(
          'Fonepay has not confirmed the final result yet. Your payment remains pending.'
        )
      } else {
        setCheckMessage(
          'Your payment is still pending. Please check again later.'
        )
      }

      reload()
    } catch {
      setCheckError(
        'Unable to verify this payment with Fonepay right now. Your payment status has not been changed. Please try again later.'
      )
    } finally {
      setCheckingPaymentId(null)
    }
  }

  const sorted = useMemo(
    () =>
      [...(payments ?? [])].sort((a, b) =>
        b.initiated_at.localeCompare(a.initiated_at)
      ),
    [payments]
  )

  // Only successful transactions count as money received.
  const paidByOrder = useMemo(() => {
    const totals = new Map<number, number>()

    for (const payment of sorted) {
      if (payment.status !== 'successful') continue

      totals.set(
        payment.order_id,
        (totals.get(payment.order_id) ?? 0) + payment.amount_paisa
      )
    }

    return totals
  }, [sorted])

  function getAmountPaid(orderId: number) {
    return paidByOrder.get(orderId) ?? 0
  }

  function getAmountDue(order: MyOrderListItem) {
    return Math.max(
      0,
      order.total_amount_paisa - getAmountPaid(order.id)
    )
  }

  const counts = useMemo(
    () =>
      Object.fromEntries(
        filters.map((f) => [
          f,
          sorted.filter((payment) => matchesPaymentFilter(payment, f)).length,
        ])
      ) as Record<PaymentFilter, number>,
    [sorted]
  )

  const visible = useMemo(
    () => sorted.filter((payment) => matchesPaymentFilter(payment, filter)),
    [sorted, filter]
  )

  const pendingCount = useMemo(
    () => sorted.filter((payment) => payment.status === 'pending').length,
    [sorted]
  )

  const awaitingPaymentOrders = useMemo(
    () =>
      (orders ?? []).filter(
        (order) =>
          order.status !== 'cancelled' &&
          (
            order.payment_status === 'unpaid' ||
            order.payment_status === 'pending' ||
            order.payment_status === 'partially_paid'
          ) &&
          order.total_amount_paisa > (paidByOrder.get(order.id) ?? 0)
      ).sort((a, b) => Number(b.id === requestedOrderId) - Number(a.id === requestedOrderId)),
    [orders, paidByOrder, requestedOrderId]
  )

  const loading = payments === null || orders === null
  const showSkeleton = useDelayedVisible(loading)

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            My payments
          </h1>

          <p className="mt-1 text-sm text-fg-muted">
            View your outstanding orders, make payments, and check payment history.
          </p>
        </div>

        <Button
          variant="secondary"
          onClick={reload}
          disabled={refreshing}
          className="w-fit"
        >
          <RefreshCw
            className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          Refresh
        </Button>
      </div>

      <div className="mt-8">
        {loading && (
          <div
            role="status"
            aria-label="Loading your payment information"
            className="min-h-96 space-y-4"
          >
            {showSkeleton &&
              [0, 1, 2].map((n) => (
                <Skeleton key={n} className="h-48 rounded-xl" />
              ))}
          </div>
        )}

        {!loading && error && (
          <ErrorMessage
            title="Unable to load payment information"
            message={error}
            onRetry={reload}
          />
        )}

        {!loading && !error && (
          <>
            {checkMessage && (
              <div
                role="status"
                className="mb-5 flex items-start gap-3 rounded-xl border border-line bg-card p-4 text-sm text-fg"
              >
                <Info
                  className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                  aria-hidden="true"
                />
                <p>{checkMessage}</p>
              </div>
            )}

            {checkError && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-3 rounded-xl border border-danger-line bg-danger-bg p-4 text-sm"
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-danger"
                  aria-hidden="true"
                />
                <p className="text-fg">{checkError}</p>
              </div>
            )}

            {/* Orders awaiting payment */}
            <section className="mb-10">
              <div className="mb-4">
                <h2 className="text-xl font-bold">
                  Orders awaiting payment
                </h2>

                <p className="mt-1 text-sm text-fg-muted">
                  Pay your 50% advance first, then settle the remaining balance.
                </p>
              </div>

              {awaitingPaymentOrders.length === 0 ? (
                <div className="rounded-xl border border-line bg-card p-5">
                  <p className="text-sm text-fg-muted">
                    You have no orders awaiting payment.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {awaitingPaymentOrders.map((order) => {
                    const existingPayment = sorted.find(
                      (payment) =>
                        payment.order_id === order.id &&
                        payment.status === 'pending'
                    )

                    const existingQrAvailable =
                      existingPayment?.provider === 'fonepay' &&
                      existingPayment.qr_status === 'created' &&
                      Boolean(existingPayment.has_qr_message)

                    const amountPaid = getAmountPaid(order.id)
                    const amountDue = getAmountDue(order)
                    const isBalancePayment = amountPaid > 0

                    return (
                      <article
                        key={order.id}
                        className="rounded-xl border border-line bg-card p-5"
                      >
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <p className="font-bold">
                              {order.order_number}
                            </p>

                            <p className="mt-1 text-sm text-fg-muted">
                              Created{' '}
                              {new Date(order.created_at).toLocaleDateString()}
                            </p>

                            <p className="mt-2 text-sm text-fg-muted">
                              Order total: {formatNpr(order.total_amount_paisa)}
                            </p>

                            {amountPaid > 0 && (
                              <p className="mt-1 text-sm text-success">
                                Paid so far: {formatNpr(amountPaid)}
                              </p>
                            )}

                            <p className="mt-2 text-lg font-extrabold">
                              {formatNpr(amountDue)}
                            </p>

                            <p className="text-xs text-fg-muted">
                              {isBalancePayment
                                ? 'Remaining balance'
                                : '50% advance payment due'}
                            </p>
                          </div>

                          <div className="sm:text-right">
                            {existingPayment ? (
                              existingQrAvailable ? (
                                <div className="space-y-2">
                                  <p className="text-sm font-semibold text-fg">
                                    Payment already initiated
                                  </p>

                                  <Button
                                    onClick={() =>
                                      openExistingPaymentQr(
                                        order,
                                        existingPayment.id
                                      )
                                    }
                                  >
                                    <CreditCard
                                      className="h-4 w-4"
                                      aria-hidden="true"
                                    />
                                    View payment QR
                                  </Button>
                                </div>
                              ) : (
                                <div className="max-w-sm rounded-lg border border-brand-red/30 bg-brand-red/5 p-3 text-sm">
                                  <p className="font-semibold text-fg">
                                    Payment already initiated
                                  </p>

                                  <p className="mt-1 text-fg-muted">
                                    This payment is still pending, but its QR
                                    code is not currently available. Please
                                    check its status in Payment history.
                                  </p>
                                </div>
                              )
                            ) : (
                              <Button
                                onClick={() => openPaymentDialog(order)}
                              >
                                <CreditCard
                                  className="h-4 w-4"
                                  aria-hidden="true"
                                />
                                {isBalancePayment
                                  ? 'Pay remaining balance'
                                  : 'Pay 50% advance'}
                              </Button>
                            )}
                          </div>
                        </div>
                      </article>
                    )
                  })}
                </div>
              )}
            </section>

            {/* Payment history */}
            <section>
              <div className="mb-4">
                <h2 className="text-xl font-bold">
                  Payment history
                </h2>

                <p className="mt-1 text-sm text-fg-muted">
                  Review previous payments and verify pending transactions.
                </p>
              </div>

              {pendingCount > 0 && (
                <div className="mb-5 flex items-start gap-3 rounded-xl border border-brand-red/40 bg-brand-red/5 p-4">
                  <Clock
                    className="mt-0.5 h-5 w-5 shrink-0 text-accent"
                    aria-hidden="true"
                  />

                  <div>
                    <p className="text-sm font-semibold text-fg">
                      {pendingCount}{' '}
                      {pendingCount === 1
                        ? 'payment is awaiting'
                        : 'payments are awaiting'}{' '}
                      confirmation.
                    </p>

                    <p className="mt-0.5 text-sm text-fg-muted">
                      Use Check status on a pending Fonepay payment to see
                      whether it has been confirmed.
                    </p>
                  </div>
                </div>
              )}

              {payments.length === 0 ? (
                <EmptyState
                  as="h3"
                  icon={
                    <CreditCard className="h-7 w-7" aria-hidden="true" />
                  }
                  title="No payment history yet"
                  message="Your payment history will appear here after you initiate a payment."
                  action={
                    <Link
                      to="/customer/orders"
                      className={buttonStyles()}
                    >
                      View my orders
                    </Link>
                  }
                />
              ) : (
                <>
                  <div className="mb-5">
                    <FilterChips
                      label="Filter payments by status"
                      options={filters}
                      labels={paymentFilterLabels}
                      counts={counts}
                      value={filter}
                      onChange={setFilter}
                    />
                  </div>

                  <div key={filter} className="page-enter">
                    {visible.length === 0 ? (
                      <EmptyState
                        as="h3"
                        icon={
                          <SearchX className="h-7 w-7" aria-hidden="true" />
                        }
                        title="No payments in this view"
                        message="There are no payments with this status."
                        action={
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setFilter('all')}
                          >
                            Show all
                          </Button>
                        }
                      />
                    ) : (
                      <div className="space-y-4">
                        {visible.map((payment) => (
                          <PaymentCard
                            key={payment.id}
                            payment={payment}
                            checking={checkingPaymentId === payment.id}
                            onCheckStatus={handleCheckStatus}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </section>

            <div className="mt-8 flex items-start gap-2 text-sm text-fg-muted">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />

              <p>
                Payments are marked as paid only after successful verification.
                If you have paid but the status has not changed,{' '}
                <Link
                  to="/contact"
                  className="font-medium text-accent hover:underline"
                >
                  contact us
                </Link>
                .
              </p>
            </div>
          </>
        )}
      </div>

      {/* Shared Fonepay payment dialog */}
      {paymentOrder && (
        <PaymentQrDialog
          orders={[paymentOrder]}
          existingPaymentId={selectedExistingPaymentId ?? undefined}
          amountPaidBeforePaisa={getAmountPaid(paymentOrder.id)}
          onClose={() => {
            setPaymentOrder(null)
            setSelectedExistingPaymentId(null)
          }}
          onChanged={reload}
        />
      )}
    </div>
  )
}
