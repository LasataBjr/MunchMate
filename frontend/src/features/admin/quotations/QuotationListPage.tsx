import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, FilePen, FileText, Plus, RefreshCw, Search, SearchX, Send, X } from 'lucide-react'

import Button, { buttonStyles } from '../../../components/ui/Button'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorMessage from '../../../components/ui/ErrorMessage'
import FilterChips from '../../../components/ui/FilterChips'
import RecordTable, { type RecordColumn } from '../../../components/ui/RecordTable'
import Skeleton from '../../../components/ui/Skeleton'
import SummaryCard from '../../../components/ui/SummaryCard'
import { fieldClass } from '../../../components/ui/fieldStyles'
import { useDelayedVisible } from '../../../hooks/useDelayedVisible'
import { getAdminQuotations } from '../../../services/api/quotations.api'
import { formatDate } from '../../../utils/formatDate'
import { formatPaisa } from '../../../utils/quotationFormatters'
import { usePageTitle } from '../../../utils/usePageTitle';

import type { AdminQuotation, QuotationStatus } from './types/quotation.types'
import QuotationStatusBadge from './components/QuotationStatusBadge'

type StatusFilter = 'all' | QuotationStatus

const filterLabels: Record<StatusFilter, string> = {
  all: 'All',
  draft: 'Draft',
  sent: 'Sent',
  accepted: 'Accepted',
  rejected: 'Rejected',
  expired: 'Expired',
  superseded: 'Superseded',
}

const filters = Object.keys(filterLabels) as StatusFilter[]

const columns: RecordColumn<AdminQuotation>[] = [
  {
    key: 'number',
    header: 'Quotation',
    render: (quotation) => (
      <Link to={`/admin/quotations/${quotation.id}`} className="font-mono text-accent hover:underline">
        {quotation.quotation_number}
        {quotation.version_number > 1 && (
          <span className="ml-2 font-sans text-xs font-normal text-fg-muted">v{quotation.version_number}</span>
        )}
      </Link>
    ),
  },
  {
    key: 'customer',
    header: 'Customer',
    render: (quotation) => (
      <>
        <span className="block font-medium text-fg">{quotation.company_name || quotation.customer_name}</span>
        <span className="block text-xs text-fg-muted">{quotation.customer_email}</span>
      </>
    ),
  },
  {
    key: 'enquiry',
    header: 'Enquiry',
    render: (quotation) => <span className="font-mono text-xs">{quotation.enquiry_number}</span>,
  },
  {
    key: 'total',
    header: 'Total',
    align: 'right',
    render: (quotation) => (
      <span className="font-medium text-fg">{formatPaisa(quotation.total_amount_paisa)}</span>
    ),
  },
  {
    key: 'status',
    header: 'Status',
    render: (quotation) => <QuotationStatusBadge status={quotation.status as QuotationStatus} />,
  },
  { key: 'created', header: 'Created', render: (quotation) => formatDate(quotation.created_at) },
]

export default function QuotationListPage() {
  usePageTitle("Quotations");
  // null means "not loaded yet"
  const [quotations, setQuotations] = useState<AdminQuotation[] | null>(null)
  const [error, setError] = useState('')
  const [refreshing, setRefreshing] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<StatusFilter>('all')

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        setError('')

        const response = await getAdminQuotations()
        if (!cancelled) setQuotations(response.quotations)
      } catch {
        if (!cancelled) setError('Unable to load quotations. Please try again.')
      } finally {
        if (!cancelled) setRefreshing(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  function reload() {
    setRefreshing(true)
    setReloadKey((key) => key + 1)
  }

  function clearFilters() {
    setSearch('')
    setStatus('all')
  }

  // Search first, so the chip counts follow the search box
  const searched = useMemo(() => {
    const term = search.toLowerCase().trim()
    const list = quotations ?? []

    if (!term) return list

    return list.filter(
      (quotation) =>
        quotation.quotation_number.toLowerCase().includes(term) ||
        quotation.enquiry_number.toLowerCase().includes(term) ||
        quotation.customer_name.toLowerCase().includes(term) ||
        (quotation.company_name ?? '').toLowerCase().includes(term)
    )
  }, [quotations, search])

  const filtered = useMemo(
    () => (status === 'all' ? searched : searched.filter((quotation) => quotation.status === status)),
    [searched, status]
  )

  const counts = useMemo(
    () =>
      Object.fromEntries(
        filters.map((filter) => [
          filter,
          filter === 'all'
            ? searched.length
            : searched.filter((quotation) => quotation.status === filter).length,
        ])
      ) as Record<StatusFilter, number>,
    [searched]
  )

  const all = quotations ?? []
  const draftCount = all.filter((quotation) => quotation.status === 'draft').length
  const sentCount = all.filter((quotation) => quotation.status === 'sent').length
  const acceptedCount = all.filter((quotation) => quotation.status === 'accepted').length

  const loading = quotations === null && !error
  const showSkeleton = useDelayedVisible(loading)
  const hasFilters = Boolean(search) || status !== 'all'

  function toggleStatus(next: QuotationStatus) {
    setStatus(status === next ? 'all' : next)
  }

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Quotations</h1>
          <p className="mt-1 text-sm text-fg-muted">Prepare, manage and track customer quotations.</p>
        </div>

        <Link to="/admin/quotations/create" className={`${buttonStyles()} w-fit`}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Create quotation
        </Link>
      </div>

      <div className="mt-8 space-y-6">
        {loading && (
          <div role="status" aria-label="Loading quotations" className="min-h-[32rem]">
            {showSkeleton && (
              <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {[0, 1, 2, 3].map((n) => (
                    <Skeleton key={n} className="h-24 rounded-xl" />
                  ))}
                </div>
                <Skeleton className="h-28 rounded-xl" />
                <Skeleton className="h-72 rounded-xl" />
              </div>
            )}
          </div>
        )}

        {!loading && error && quotations === null && (
          <ErrorMessage title="Unable to load quotations" message={error} onRetry={reload} />
        )}

        {quotations !== null && (
          <>
            {error && <ErrorMessage title="Unable to refresh quotations" message={error} onRetry={reload} />}

            <section aria-label="Summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <SummaryCard label="Total quotations" value={quotations.length} icon={FileText} />
              <SummaryCard
                label="Drafts"
                value={draftCount}
                icon={FilePen}
                tone="muted"
                active={status === 'draft'}
                onClick={() => toggleStatus('draft')}
              />
              <SummaryCard
                label="Awaiting response"
                value={sentCount}
                icon={Send}
                active={status === 'sent'}
                onClick={() => toggleStatus('sent')}
              />
              <SummaryCard
                label="Accepted"
                value={acceptedCount}
                icon={CheckCircle2}
                tone="success"
                active={status === 'accepted'}
                onClick={() => toggleStatus('accepted')}
              />
            </section>

            {quotations.length === 0 ? (
              <EmptyState
                as="h2"
                icon={<FileText className="h-7 w-7" aria-hidden="true" />}
                title="No quotations yet"
                message="Create a quotation from a customer enquiry to get started."
                action={
                  <Link to="/admin/quotations/create" className={buttonStyles()}>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Create quotation
                  </Link>
                }
              />
            ) : (
              <>
                <div
                  role="search"
                  className="flex flex-col gap-3 rounded-xl border border-line bg-card p-3 shadow-sm"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="relative sm:max-w-sm sm:flex-1">
                      <Search
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search quotation, enquiry or customer"
                        aria-label="Search quotations"
                        className={`${fieldClass(false)} pl-9`}
                      />
                    </div>

                    <div className="flex items-center gap-2 sm:ml-auto">
                      {hasFilters && (
                        <Button variant="ghost" size="sm" onClick={clearFilters}>
                          <X className="h-4 w-4" aria-hidden="true" />
                          Clear filters
                        </Button>
                      )}
                      <Button variant="ghost" size="sm" onClick={reload} disabled={refreshing}>
                        <RefreshCw
                          className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`}
                          aria-hidden="true"
                        />
                        Refresh
                      </Button>
                    </div>
                  </div>

                  <FilterChips
                    label="Filter quotations by status"
                    options={filters}
                    labels={filterLabels}
                    counts={counts}
                    value={status}
                    onChange={setStatus}
                  />
                </div>

                <p className="text-sm text-fg-muted" aria-live="polite">
                  Showing <span className="font-semibold text-fg">{filtered.length}</span> of{' '}
                  {quotations.length} quotations. The API currently returns the latest 50.
                </p>

                {filtered.length === 0 ? (
                  <EmptyState
                    as="h2"
                    icon={<SearchX className="h-7 w-7" aria-hidden="true" />}
                    title="No quotations found"
                    message="Try a different search word or status."
                    action={
                      <Button variant="secondary" size="sm" onClick={clearFilters}>
                        Clear filters
                      </Button>
                    }
                  />
                ) : (
                  <div className="rounded-xl border border-line bg-card p-4 shadow-sm sm:p-5">
                    <RecordTable
                      caption="Quotations"
                      columns={columns}
                      rows={filtered}
                      getKey={(quotation) => quotation.id}
                    />
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}