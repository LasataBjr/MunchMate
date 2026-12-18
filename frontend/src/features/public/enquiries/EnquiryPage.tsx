import { useEffect, useState, type RefObject } from 'react'
import { Link, useLocation, useNavigate, useOutletContext, useSearchParams } from 'react-router-dom'
import axios from 'axios'

import { usePageTitle } from '../../../utils/usePageTitle';
import Container from '../../../components/layout/Container'
import { getMachines } from '../../../services/api/machines.api'
import { createEnquiry } from '../../../services/api/enquiries.api'
import { FileText } from 'lucide-react'
import PageHeader from '../../../components/layout/PageHeader'
import Button, { buttonStyles } from '../../../components/ui/Button'
import { useAuth } from '../../../app/providers/AuthProvider'

import type { Machine } from '../machine-catalog/types/machine.types'
import type {
  CreateEnquiryInput,
  EnquiryDraft,
  EnquiryItemInput,
  SelectedEnquiryItem,
} from './types/enquiry.types'

import EnquiryForm from './components/EnquiryForm'
import EnquirySummary from './components/EnquirySummary'
import EnquirySuccess from './components/EnquirySuccess'

function EnquiryPage() {
  usePageTitle("Request an enquiry");
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const { user, isLoading: checkingSession, clearSession } = useAuth()
  const draftRef = useOutletContext<RefObject<EnquiryDraft | null>>()
  const [searchParams] = useSearchParams()
  const requestedMachineId = searchParams.get('machineId')

  const [machines, setMachines] = useState<Machine[]>([])
  const [items, setItems] = useState<EnquiryItemInput[]>([])
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [loadFailed, setLoadFailed] = useState(false)
  const [retryCount, setRetryCount] = useState(0)
  const [restoredDraft, setRestoredDraft] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submittedNumber, setSubmittedNumber] = useState<string | null>(null)

  // Load active machines and preselect a machine from the URL, if provided.
  useEffect(() => {
    let cancelled = false

    async function loadMachines() {
      try {
        setLoading(true)
        setLoadFailed(false)
        setError(null)

        const response = await getMachines()
        if (cancelled) return

        setMachines(response.machines)

        const draft = draftRef.current
        if (draft && draft.search === search) {
          const available = new Set(response.machines.map((machine) => machine.id))
          const availableItems = draft.items.filter((item) => available.has(item.machine_model_id))
          setItems(availableItems)
          setMessage(draft.message)
          setRestoredDraft(true)
          if (availableItems.length < draft.items.length) {
            setError('Some machines are no longer available. Review your selection before continuing.')
          }
          draftRef.current = null
        } else if (requestedMachineId) {
          const id = Number(requestedMachineId)
          const requestedMachine = response.machines.find((machine) => machine.id === id)

          if (Number.isInteger(id) && requestedMachine) {
            setItems([{ machine_model_id: requestedMachine.id, quantity: 1, notes: null }])
          } else {
            setError(
              'The machine from your link is unavailable. You can still select another machine.'
            )
          }
        }
      } catch {
        if (!cancelled) setLoadFailed(true)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void loadMachines()
    return () => {
      cancelled = true
    }
  }, [draftRef, requestedMachineId, retryCount, search])

  useEffect(() => {
    if (restoredDraft && !loading && user?.role === 'Customer') {
      document.getElementById('summary-heading')?.focus()
    }
  }, [restoredDraft, loading, user?.role])

  const selected: SelectedEnquiryItem[] = items.flatMap((item) => {
    const machine = machines.find((m) => m.id === item.machine_model_id)
    return machine ? [{ machine, item }] : []
  })

  function handleAddMachine(id: number) {
    setItems((current) =>
      current.some((item) => item.machine_model_id === id)
        ? current
        : [...current, { machine_model_id: id, quantity: 1, notes: null }]
    )
    setError(null)
  }

  function handleQuantityChange(machineId: number, quantity: number) {
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10000) return

    setItems((current) =>
      current.map((item) =>
        item.machine_model_id === machineId ? { ...item, quantity } : item
      )
    )
  }

  function handleNotesChange(machineId: number, notes: string) {
    setItems((current) =>
      current.map((item) =>
        item.machine_model_id === machineId ? { ...item, notes } : item
      )
    )
  }

  function handleRemoveMachine(machineId: number) {
    setItems((current) => current.filter((item) => item.machine_model_id !== machineId))
  }

  function handleNewEnquiry() {
    setSubmittedNumber(null)
    setError(null)
  }

  function continueToLogin() {
    draftRef.current = { search, items, message }
    navigate('/login', { state: { from: { pathname, search } } })
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (checkingSession || submitting) return
    setError(null)

    if (items.length === 0) {
      setError('Please select at least one machine.')
      return
    }

    if (items.length > 50) {
      setError('You can select a maximum of 50 different machines.')
      return
    }

    if (!user) {
      continueToLogin()
      return
    }

    if (user.role !== 'Customer' || !user.customer_id) {
      setError('Sign in with a customer account to send this request.')
      return
    }

    const input: CreateEnquiryInput = {
      message: message.trim() || null,
      items: items.map((item) => ({
        machine_model_id: item.machine_model_id,
        quantity: item.quantity,
        notes: item.notes?.trim() || null,
      })),
    }

    try {
      setSubmitting(true)

      const response = await createEnquiry(input)

      setSubmittedNumber(response.enquiry.enquiry_number)
      setItems([])
      setMessage('')
      window.scrollTo({ top: 0 })
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const status = err.response?.status

        if (status === 401) {
          clearSession()
          continueToLogin()
        } else if (status === 400) {
          setError(
            err.response?.data?.message ||
              'One or more selected machines are unavailable. Please review your selection.'
          )
        } else {
          setError(
            err.response?.data?.message || 'Unable to submit your enquiry. Please try again.'
          )
        }
      } else {
        setError('Something went wrong. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <Container className="py-16">
        <div role="status" aria-label="Loading machines" className="space-y-5">
          <div className="h-8 w-64 animate-pulse rounded bg-hover" />
          <div className="h-24 animate-pulse rounded-xl bg-hover" />
          <div className="h-48 animate-pulse rounded-xl bg-hover" />
        </div>
      </Container>
    )
  }

  return (
    <>
      <PageHeader
        align="left"
        icon={FileText}
        title={<>Request a <span className="text-accent">quotation</span></>}
        description="Choose the vending machines you are interested in, set the quantities and share any requirements."
      />

      <Container className="py-8 sm:py-10">
        {error && selected.length === 0 && !submittedNumber && (
          <div
            role="alert"
            className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
          >
            {error}
          </div>
        )}

        {submittedNumber ? (
          <EnquirySuccess enquiryNumber={submittedNumber} onNewEnquiry={handleNewEnquiry} />
        ) : loadFailed ? (
          <div role="alert" className="rounded-xl border border-line bg-card p-8 text-center">
            <h2 className="font-semibold text-fg">Unable to load machines</h2>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <Button onClick={() => setRetryCount((count) => count + 1)}>Try again</Button>
              <Link to="/contact" className={buttonStyles({ variant: 'secondary' })}>Contact Grab24</Link>
            </div>
          </div>
        ) : machines.length === 0 ? (
          <div className="rounded-xl border border-line bg-card p-8 text-center">
            <h2 className="font-semibold text-fg">No machines currently available</h2>
            <p className="mt-2 text-sm text-fg-muted">
              Please check back later or contact our team.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
            <div className="min-w-0 lg:col-span-2">
              <EnquiryForm
                machines={machines}
                selected={selected}
                message={message}
                submitting={submitting}
                onAddMachine={handleAddMachine}
                onQuantityChange={handleQuantityChange}
                onNotesChange={handleNotesChange}
                onRemoveMachine={handleRemoveMachine}
                onMessageChange={setMessage}
                onSubmit={handleSubmit}
              />
            </div>

            <aside className="min-w-0 lg:sticky lg:top-24">
              <EnquirySummary
                selected={selected}
                submitting={submitting}
                checkingSession={checkingSession}
                isGuest={!user}
                wrongAccount={Boolean(user && (user.role !== 'Customer' || !user.customer_id))}
                error={selected.length > 0 ? error : null}
              />
            </aside>
          </div>
        )}
      </Container>
    </>
  )
}

export default EnquiryPage;
