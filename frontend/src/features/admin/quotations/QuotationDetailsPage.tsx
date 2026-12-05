import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { isAxiosError } from 'axios'
import {
  ArrowLeft,
  CalendarClock,
  CalendarDays,
  FileText,
  Mail,
  Package,
  Pencil,
  Phone,
  Send,
  UserRound,
} from 'lucide-react'

import Avatar from '../../../components/ui/Avatar'
import Button, { buttonStyles } from '../../../components/ui/Button'
import ConfirmDialog from '../../../components/ui/ConfirmDialog'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorMessage from '../../../components/ui/ErrorMessage'
import Skeleton from '../../../components/ui/Skeleton'
import { useDelayedVisible } from '../../../hooks/useDelayedVisible'
import { getAdminQuotationById, sendAdminQuotation } from '../../../services/api/quotations.api'
import { getApiErrorMessage } from '../../../utils/getApiErrorMessage'
import { formatDate, formatDateTime } from '../../../utils/formatDate'
import { formatPaisa } from '../../../utils/quotationFormatters'
import { usePageTitle } from '../../../utils/usePageTitle';

import type { AdminQuotation } from './types/quotation.types'
import QuotationItemsTable from './components/QuotationItemsTable'
import QuotationStatusBadge from './components/QuotationStatusBadge'

const statusHints: Record<string, string> = {
  draft: 'Only your team can see this draft. Send it when it is ready so the customer can respond.',
  sent: 'Sent to the customer. Waiting for their response.',
  accepted: 'The customer accepted this quotation.',
  rejected: 'The customer rejected this quotation.',
  expired: 'This quotation has passed its validity date.',
  superseded: 'A newer version of this quotation replaced this one.',
}

export default function QuotationDetailsPage() {
  usePageTitle("Quotation details");
  const { id } = useParams()

  const quotationId = Number(id)
  const validId = Boolean(id) && Number.isInteger(quotationId) && quotationId > 0

  const [quotation, setQuotation] = useState<AdminQuotation | null>(null)
  const [loading, setLoading] = useState(validId)
  const [error, setError] = useState<string | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  const [confirmOpen, setConfirmOpen] = useState(false)
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState<string | null>(null)

  const showSkeleton = useDelayedVisible(loading)

  useEffect(() => {
    if (!validId) return

    let cancelled = false

    async function loadQuotation() {
      try {
        setError(null)
        setNotFound(false)

        const response = await getAdminQuotationById(quotationId)
        if (!cancelled) setQuotation(response.quotation)
      } catch (err) {
        if (cancelled) return

        if (isAxiosError(err) && err.response?.status === 404) {
          setNotFound(true)
        } else {
          setError('Unable to load this quotation.')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void loadQuotation()
    return () => {
      cancelled = true
    }
  }, [quotationId, validId, reloadKey])

  async function handleSend() {
    if (!quotation) return

    try {
      setSending(true)
      setSendError(null)

      await sendAdminQuotation(quotation.id)

      setConfirmOpen(false)
      setReloadKey((key) => key + 1)
    } catch (err) {
      setSendError(
        getApiErrorMessage(err, 'Could not send the quotation. Please check its current status.')
      )
    } finally {
      setSending(false)
    }
  }

  const backLink = (
    <Link
      to="/admin/quotations"
      className="inline-flex items-center gap-2 text-sm font-medium text-fg-muted transition-colors hover:text-accent"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      Quotations
    </Link>
  )

  if (!validId || notFound) {
    return (
      <div>
        {backLink}
        <EmptyState
          as="h2"
          className="mt-6"
          icon={<FileText className="h-7 w-7" aria-hidden="true" />}
          title="Quotation not found"
          message="This quotation does not exist or has been removed."
          action={
            <Link to="/admin/quotations" className={buttonStyles()}>
              Back to quotations
            </Link>
          }
        />
      </div>
    )
  }

  if (loading) {
    return (
      <div role="status" aria-label="Loading quotation" className="min-h-[32rem]">
        {backLink}
        {showSkeleton && (
          <>
            <Skeleton className="mt-6 h-9 w-72" />
            <div className="mt-8 grid gap-6 lg:grid-cols-3">
              <div className="space-y-6 lg:col-span-2">
                <Skeleton className="h-72 rounded-xl" />
                <Skeleton className="h-32 rounded-xl" />
              </div>
              <Skeleton className="h-96 rounded-xl" />
            </div>
          </>
        )}
      </div>
    )
  }

  if (error || !quotation) {
    return (
      <div>
        {backLink}
        <ErrorMessage
          className="mt-6"
          title="Unable to load quotation"
          message={error ?? 'Quotation not found.'}
          onRetry={() => setReloadKey((key) => key + 1)}
        />
      </div>
    )
  }

  const isDraft = quotation.status === 'draft'
  const customerName = quotation.company_name || quotation.customer_name

  return (
    <div>
      {backLink}

      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm text-fg-muted">Quotation</p>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="break-all font-mono text-2xl font-extrabold tracking-tight sm:text-3xl">
              {quotation.quotation_number}
            </h1>
            <QuotationStatusBadge status={quotation.status} />
          </div>
          <p className="mt-1 text-sm text-fg-muted">
            Version {quotation.version_number} · Enquiry {quotation.enquiry_number}
          </p>
        </div>

        {quotation.status === 'accepted' && (
          <Link to={`/admin/orders/create?quotationId=${quotation.id}`} className={buttonStyles()}>
            Create order
          </Link>
        )}
        {isDraft && (
          <div className="flex flex-wrap gap-2">
            <Link
              to={`/admin/quotations/${quotation.id}/edit`}
              className={buttonStyles({ variant: 'secondary' })}
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
              Edit draft
            </Link>

            <Button
              onClick={() => {
                setSendError(null)
                setConfirmOpen(true)
              }}
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              Send quotation
            </Button>
          </div>
        )}
      </div>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-3">
        {/* Main column */}
        <div className="space-y-6 lg:col-span-2">
          <section
            aria-labelledby="items-heading"
            className="rounded-xl border border-line bg-card p-5 shadow-sm sm:p-6"
          >
            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-red/10 text-accent">
                <Package className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 id="items-heading" className="font-semibold text-fg">
                Quoted machines
              </h2>
            </div>

            <QuotationItemsTable items={quotation.items ?? []} />
          </section>

          {quotation.terms && (
            <section
              aria-labelledby="terms-heading"
              className="rounded-xl border border-line bg-card p-5 shadow-sm sm:p-6"
            >
              <h2 id="terms-heading" className="font-semibold text-fg">
                Terms and conditions
              </h2>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-fg-muted">{quotation.terms}</p>
            </section>
          )}
        </div>

        {/* Side column */}
        <aside className="space-y-6 lg:sticky lg:top-24">
          <section
            aria-labelledby="summary-heading"
            className="rounded-xl border border-line border-t-4 border-t-brand-red bg-card p-5 shadow-sm"
          >
            <h2 id="summary-heading" className="text-sm font-semibold text-fg">
              Price summary
            </h2>

            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-fg-muted">Subtotal</dt>
                <dd className="font-medium tabular-nums text-fg">{formatPaisa(quotation.subtotal_paisa)}</dd>
              </div>

              {quotation.discount_paisa > 0 && (
                <div className="flex justify-between gap-4">
                  <dt className="text-fg-muted">Discount</dt>
                  <dd className="font-medium tabular-nums text-success">
                    − {formatPaisa(quotation.discount_paisa)}
                  </dd>
                </div>
              )}

              {quotation.tax_amount_paisa > 0 && (
                <div className="flex justify-between gap-4">
                  <dt className="text-fg-muted">Tax</dt>
                  <dd className="font-medium tabular-nums text-fg">{formatPaisa(quotation.tax_amount_paisa)}</dd>
                </div>
              )}

              <div className="flex items-baseline justify-between gap-4 border-t border-line pt-4">
                <dt className="font-semibold text-fg">Total</dt>
                <dd className="text-2xl font-extrabold tabular-nums text-accent">
                  {formatPaisa(quotation.total_amount_paisa)}
                </dd>
              </div>
            </dl>

            <p className="mt-4 border-t border-line pt-4 text-sm leading-6 text-fg-muted">
              {statusHints[quotation.status] ?? ''}
            </p>
          </section>

          <section
            aria-labelledby="customer-heading"
            className="rounded-xl border border-line bg-card p-5 shadow-sm"
          >
            <h2 id="customer-heading" className="mb-4 flex items-center gap-2 text-sm font-semibold text-fg">
              <UserRound className="h-4 w-4 text-accent" aria-hidden="true" />
              Customer
            </h2>

            <div className="flex items-center gap-3">
              <Avatar name={customerName} />
              <div className="min-w-0">
                <p className="font-semibold text-fg">{customerName}</p>
                {quotation.company_name && (
                  <p className="text-xs text-fg-muted">Contact: {quotation.customer_name}</p>
                )}
              </div>
            </div>

            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-fg-muted" aria-hidden="true" />
                <div className="min-w-0">
                  <dt className="sr-only">Email</dt>
                  <dd>
                    <a href={`mailto:${quotation.customer_email}`} className="break-all text-accent hover:underline">
                      {quotation.customer_email}
                    </a>
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-fg-muted" aria-hidden="true" />
                <div>
                  <dt className="sr-only">Phone</dt>
                  <dd>
                    {quotation.customer_phone ? (
                      <a
                        href={`tel:${quotation.customer_phone.replace(/\s/g, '')}`}
                        className="text-accent hover:underline"
                      >
                        {quotation.customer_phone}
                      </a>
                    ) : (
                      <span className="text-fg-muted">No phone provided</span>
                    )}
                  </dd>
                </div>
              </div>
            </dl>
          </section>

          <section
            aria-labelledby="info-heading"
            className="rounded-xl border border-line bg-card p-5 shadow-sm"
          >
            <h2 id="info-heading" className="mb-4 text-sm font-semibold text-fg">
              Quotation information
            </h2>

            <dl className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <UserRound className="mt-0.5 h-4 w-4 shrink-0 text-fg-muted" aria-hidden="true" />
                <div>
                  <dt className="text-fg-muted">Created by</dt>
                  <dd className="font-medium text-fg">{quotation.created_by_name}</dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-fg-muted" aria-hidden="true" />
                <div>
                  <dt className="text-fg-muted">Created</dt>
                  <dd className="font-medium text-fg">{formatDateTime(quotation.created_at)}</dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-fg-muted" aria-hidden="true" />
                <div>
                  <dt className="text-fg-muted">Valid until</dt>
                  <dd className="font-medium text-fg">
                    {quotation.valid_until ? formatDate(quotation.valid_until) : 'Not specified'}
                  </dd>
                </div>
              </div>
            </dl>
          </section>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Send this quotation?"
        description="The customer will be able to accept or reject it. Sent quotations cannot be edited, so to change one later you will need to create a new version."
        confirmLabel="Send quotation"
        loadingLabel="Sending..."
        loading={sending}
        error={sendError}
        onConfirm={() => void handleSend()}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  )
}
