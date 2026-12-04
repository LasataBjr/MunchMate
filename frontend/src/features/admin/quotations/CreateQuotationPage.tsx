import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AlertTriangle, ArrowLeft } from 'lucide-react'

import ErrorMessage from '../../../components/ui/ErrorMessage'
import Skeleton from '../../../components/ui/Skeleton'
import { useDelayedVisible } from '../../../hooks/useDelayedVisible'
import { getAdminEnquiries, getAdminEnquiryById } from '../../../services/api/enquiries.api'
import type { AdminEnquiryDetails } from '../enquiries/types/enquiry.types'
import { getAdminMachines } from '../../../services/api/machines.api'
import { createAdminQuotation } from '../../../services/api/quotations.api'
import { getApiErrorMessage } from '../../../utils/getApiErrorMessage'
import { usePageTitle } from '../../../utils/usePageTitle';

import QuotationForm from './components/QuotationForm'

import type {
  CreateQuotationInput,
  QuotationEnquiryOption,
  QuotationMachineOption,
} from './types/quotation.types'

export default function CreateQuotationPage() {
  usePageTitle("Create quotation");
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const requestedId = params.get('enquiryId')
  const [source, setSource] = useState<AdminEnquiryDetails | null>(null)

  const [enquiries, setEnquiries] = useState<QuotationEnquiryOption[]>([])
  const [machines, setMachines] = useState<QuotationMachineOption[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  const showSkeleton = useDelayedVisible(loading)

  useEffect(() => {
    let cancelled = false

    async function loadOptions() {
      try {
        setLoading(true)
        setError('')

        const [enquiryResponse, machineResponse, sourceResponse] = await Promise.all([
          getAdminEnquiries(),
          getAdminMachines(),
          requestedId === null ? null : getAdminEnquiryById(Number(requestedId)),
        ])

        if (cancelled) return

        // These fields should match your existing admin API response types.
        const enquiryOptions: QuotationEnquiryOption[] = enquiryResponse.enquiries
        const machineOptions = machineResponse.machines

        const eligible = enquiryOptions.filter((enquiry) => ['new', 'reviewing', 'quoted'].includes(enquiry.status))
        if (sourceResponse && !['new', 'reviewing', 'quoted'].includes(sourceResponse.enquiry.status)) {
          setError('This enquiry is closed and cannot be quoted.')
          return
        }
        if (sourceResponse && !eligible.some((entry) => entry.id === sourceResponse.enquiry.id)) {
          eligible.push(sourceResponse.enquiry)
        }
        setSource(sourceResponse?.enquiry ?? null)
        setEnquiries(eligible)
        setMachines(machineOptions.filter((machine) => machine.is_active === 1))
      } catch {
        if (!cancelled) setError('Unable to load enquiries and machine models.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void loadOptions()
    return () => {
      cancelled = true
    }
  }, [reloadKey, requestedId])

  async function handleCreate(input: CreateQuotationInput) {
    setSubmitting(true)

    try {
      const response = await createAdminQuotation(input)
      navigate(`/admin/quotations/${response.quotation.id}`)
    } catch (err) {
      throw new Error(
        getApiErrorMessage(err, 'Could not create the quotation. Check the enquiry and machine selections.')
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <Link
        to="/admin/quotations"
        className="inline-flex items-center gap-2 text-sm font-medium text-fg-muted transition-colors hover:text-accent"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Quotations
      </Link>

      <div className="mt-4">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Create quotation</h1>
        <p className="mt-1 text-sm text-fg-muted">Prepare a draft quotation for a customer enquiry.</p>
      </div>

      <div className="mt-8">
        {loading && (
          <div role="status" aria-label="Loading quotation form" className="min-h-[32rem]">
            {showSkeleton && (
              <div className="grid gap-6 lg:grid-cols-3">
                <div className="space-y-6 lg:col-span-2">
                  <Skeleton className="h-32 rounded-xl" />
                  <Skeleton className="h-72 rounded-xl" />
                </div>
                <Skeleton className="h-96 rounded-xl" />
              </div>
            )}
          </div>
        )}

        {!loading && error && (
          <ErrorMessage
            title="Unable to load the form"
            message={error}
            onRetry={() => setReloadKey((key) => key + 1)}
          />
        )}

        {!loading && !error && (
          <>
            {machines.length === 0 && (
              <div
                role="status"
                className="mb-6 flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <p>
                  There are no active machine models available. Activate or create a machine before
                  preparing a quotation.
                </p>
              </div>
            )}

            <QuotationForm
              key={requestedId}
              source={source}
              enquiries={enquiries}
              machines={machines}
              submitting={submitting}
              onSubmit={handleCreate}
              onCancel={() => navigate('/admin/quotations')}
            />
          </>
        )}
      </div>
    </div>
  )
}
