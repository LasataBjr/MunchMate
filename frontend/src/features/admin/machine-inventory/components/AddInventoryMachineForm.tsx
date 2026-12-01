import { useState, type FormEvent } from 'react'
import { CheckCircle2, ChevronDown, PackagePlus } from 'lucide-react'

import Button from '../../../../components/ui/Button'
import Input from '../../../../components/ui/Input'
import Select from '../../../../components/ui/Select'
import { addInventoryMachine } from '../../../../services/api/inventory.api'
import { getApiErrorMessage } from '../../../../utils/getApiErrorMessage'

import type { AdminMachine } from '../../../public/machine-catalog/types/machine.types'

interface Props {
  machines: AdminMachine[]
  onAdded: () => void
  // Open when there is nothing in inventory yet, collapsed once there is stock
  defaultOpen?: boolean
}

export default function AddInventoryMachineForm({ machines, onAdded, defaultOpen = false }: Props) {
  // Read once, so registering the first machine does not collapse the form
  const [initiallyOpen] = useState(defaultOpen)

  const [machineModelId, setMachineModelId] = useState('')
  const [serialNumber, setSerialNumber] = useState('')
  const [purchaseDate, setPurchaseDate] = useState('')

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const activeMachines = machines.filter((machine) => machine.is_active === 1)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setError('')
    setSuccess('')

    if (!machineModelId) {
      setError('Please select a machine model.')
      return
    }

    if (!serialNumber.trim()) {
      setError('Please enter the machine serial number.')
      return
    }

    try {
      setSubmitting(true)

      await addInventoryMachine({
        machine_model_id: Number(machineModelId),
        serial_number: serialNumber.trim(),
        ...(purchaseDate ? { purchase_date: purchaseDate } : {}),
      })

      setSuccess('Machine registered successfully.')

      setMachineModelId('')
      setSerialNumber('')
      setPurchaseDate('')

      onAdded()
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Unable to register machine. Please try again.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <details open={initiallyOpen} className="group rounded-xl border border-line bg-card shadow-sm">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-red [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-brand-red/10 text-accent">
            <PackagePlus className="h-5 w-5" aria-hidden="true" />
          </span>
          <span>
            <span className="block font-semibold text-fg">Register a machine</span>
            <span className="block text-sm text-fg-muted">
              Add an individual machine to your warehouse inventory.
            </span>
          </span>
        </span>

        <ChevronDown
          className="h-5 w-5 shrink-0 text-fg-muted transition-transform group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>

      <div className="border-t border-line p-5 sm:p-6">
        {error && (
          <p
            role="alert"
            className="mb-5 rounded-lg border border-danger-line bg-danger-bg px-4 py-3 text-sm text-danger"
          >
            {error}
          </p>
        )}

        {success && (
          <p
            role="status"
            className="mb-5 flex items-start gap-2 rounded-lg border border-success-line bg-success-bg px-4 py-3 text-sm text-success"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {success}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-5 md:grid-cols-3">
            <Select
              label="Machine model"
              value={machineModelId}
              onChange={(event) => setMachineModelId(event.target.value)}
              disabled={submitting}
              required
              placeholder="Select machine model"
              options={activeMachines.map((machine) => ({
                label: `${machine.name} (${machine.model_number})`,
                value: String(machine.id),
              }))}
              hint={activeMachines.length === 0 ? 'No active machine models available.' : undefined}
            />

            <Input
              label="Serial number"
              value={serialNumber}
              onChange={(event) => setSerialNumber(event.target.value)}
              placeholder="e.g. G24-VM-0001"
              maxLength={100}
              required
              disabled={submitting}
              className="font-mono"
            />

            <Input
              label="Purchase date"
              type="date"
              value={purchaseDate}
              onChange={(event) => setPurchaseDate(event.target.value)}
              disabled={submitting}
              hint="Optional"
            />
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              loading={submitting}
              loadingText="Registering..."
              disabled={activeMachines.length === 0}
            >
              <PackagePlus className="h-4 w-4" aria-hidden="true" />
              Register machine
            </Button>
          </div>
        </form>
      </div>
    </details>
  )
}