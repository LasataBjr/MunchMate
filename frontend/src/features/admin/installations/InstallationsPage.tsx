import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarClock, CheckCircle2, Clock, Plus, RefreshCw, Search, SearchX, Wrench, X } from 'lucide-react'

import Button, { buttonStyles } from '../../../components/ui/Button'
import EmptyState from '../../../components/ui/EmptyState'
import ErrorMessage from '../../../components/ui/ErrorMessage'
import FilterChips from '../../../components/ui/FilterChips'
import Skeleton from '../../../components/ui/Skeleton'
import SummaryCard from '../../../components/ui/SummaryCard'
import { fieldClass } from '../../../components/ui/fieldStyles'
import { useDelayedVisible } from '../../../hooks/useDelayedVisible'
import { getAdminInstallations } from '../../../services/api/installations.api'
import { usePageTitle } from '../../../utils/usePageTitle'

import type { Installation } from './types/installation.types'

import InstallationsTable from './components/InstallationsTable'
import {
  installationFilterLabels,
  installationFilters,
  type InstallationStatusFilter,
} from './installationStatus'

export default function InstallationsPage() {
  usePageTitle('Installations')

  // null means "not loaded yet"
  const [installations, setInstallations] = useState<Installation[] | null>(null)
  const [error, setError] = useState('')
  const [refreshing, setRefreshing] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<InstallationStatusFilter>('all')

  useEffect(() => {
    let cancelled = false

    async function loadInstallations() {
      try {
        setError('')

        const response = await getAdminInstallations()
        if (!cancelled) setInstallations(response.data)
      } catch {
        if (!cancelled) setError('Unable to load installations. Please try again.')
      } finally {
        if (!cancelled) setRefreshing(false)
      }
    }

    void loadInstallations()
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
    const list = installations ?? []

    if (!term) return list

    return list.filter(
      (installation) =>
        installation.order_number.toLowerCase().includes(term) ||
        (installation.delivery_number ?? '').toLowerCase().includes(term) ||
        (installation.city ?? '').toLowerCase().includes(term) ||
        (installation.assigned_to_name ?? '').toLowerCase().includes(term)
    )
  }, [installations, search])

  const filtered = useMemo(
    () =>
      status === 'all' ? searched : searched.filter((installation) => installation.status === status),
    [searched, status]
  )

  const counts = useMemo(
    () =>
      Object.fromEntries(
        installationFilters.map((filter) => [
          filter,
          filter === 'all'
            ? searched.length
            : searched.filter((installation) => installation.status === filter).length,
        ])
      ) as Record<InstallationStatusFilter, number>,
    [searched]
  )

  const all = installations ?? []
  const pending = all.filter((item) => item.status === 'pending').length
  const scheduled = all.filter((item) => item.status === 'scheduled').length
  const inProgress = all.filter((item) => item.status === 'in_progress').length
  const completed = all.filter((item) => item.status === 'completed').length

  const loading = installations === null && !error
  const showSkeleton = useDelayedVisible(loading)
  const hasFilters = Boolean(search) || status !== 'all'

  function toggleStatus(next: InstallationStatusFilter) {
    setStatus(status === next ? 'all' : next)
  }

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Installations</h1>
          <p className="mt-1 text-sm text-fg-muted">
            Assign technicians, schedule machine installations and track progress.
          </p>
        </div>

        <Link to="/admin/installations/create" className={`${buttonStyles()} w-fit`}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Create installation
        </Link>
      </div>

      <div className="mt-8 space-y-6">
        {loading && (
          <div role="status" aria-label="Loading installations" className="min-h-[32rem]">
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

        {!loading && error && installations === null && (
          <ErrorMessage title="Unable to load installations" message={error} onRetry={reload} />
        )}

        {installations !== null && (
          <>
            {error && <ErrorMessage title="Unable to refresh installations" message={error} onRetry={reload} />}

            <section aria-label="Summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <SummaryCard
                label="Pending"
                value={pending}
                icon={Clock}
                tone="muted"
                active={status === 'pending'}
                onClick={() => toggleStatus('pending')}
              />
              <SummaryCard
                label="Scheduled"
                value={scheduled}
                icon={CalendarClock}
                active={status === 'scheduled'}
                onClick={() => toggleStatus('scheduled')}
              />
              <SummaryCard
                label="In progress"
                value={inProgress}
                icon={Wrench}
                active={status === 'in_progress'}
                onClick={() => toggleStatus('in_progress')}
              />
              <SummaryCard
                label="Completed"
                value={completed}
                icon={CheckCircle2}
                tone="success"
                active={status === 'completed'}
                onClick={() => toggleStatus('completed')}
              />
            </section>

            {installations.length === 0 ? (
              <EmptyState
                as="h2"
                icon={<Wrench className="h-7 w-7" aria-hidden="true" />}
                title="No installations yet"
                message="Create an installation once machines have been delivered to a customer."
                action={
                  <Link to="/admin/installations/create" className={buttonStyles()}>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Create installation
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
                        placeholder="Search order, delivery, city or installer"
                        aria-label="Search installations"
                        className={`${fieldClass(false)} pl-9`}
                      />
                    </div>

                    {hasFilters && (
                      <Button variant="ghost" size="sm" onClick={clearFilters} className="sm:ml-auto">
                        <X className="h-4 w-4" aria-hidden="true" />
                        Clear filters
                      </Button>
                    )}
                  </div>

                  <FilterChips
                    label="Filter installations by status"
                    options={installationFilters}
                    labels={installationFilterLabels}
                    counts={counts}
                    value={status}
                    onChange={setStatus}
                  />
                </div>

                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm text-fg-muted" aria-live="polite">
                    Showing <span className="font-semibold text-fg">{filtered.length}</span> of{' '}
                    {installations.length} installations
                  </p>

                  <Button variant="ghost" size="sm" onClick={reload} disabled={refreshing}>
                    <RefreshCw
                      className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                    Refresh
                  </Button>
                </div>

                {filtered.length === 0 ? (
                  <EmptyState
                    as="h2"
                    icon={<SearchX className="h-7 w-7" aria-hidden="true" />}
                    title="No installations found"
                    message="Try a different search word or status."
                    action={
                      <Button variant="secondary" size="sm" onClick={clearFilters}>
                        Clear filters
                      </Button>
                    }
                  />
                ) : (
                  <InstallationsTable installations={filtered} />
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}