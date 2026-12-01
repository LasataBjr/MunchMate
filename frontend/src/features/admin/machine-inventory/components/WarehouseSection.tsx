import { useState } from 'react'
import { AlertTriangle, Building2, MapPin } from 'lucide-react'

import Button from '../../../../components/ui/Button'
import Input from '../../../../components/ui/Input'
import StatusBadge from '../../../../components/ui/StatusBadge'
import { createWarehouse } from '../../../../services/api/inventory.api'

import type { Warehouse } from '../types/inventory.types'

interface Props {
  warehouse: Warehouse | null
  onCreated: (warehouse: Warehouse) => void
}

export default function WarehouseSection({ warehouse, onCreated }: Props) {
  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    try {
      setLoading(true)
      setError('')

      const response = await createWarehouse({
        name: name.trim(),
        address: address.trim(),
      })

      onCreated(response.warehouse)
      setName('')
      setAddress('')
    } catch {
      setError('Unable to create warehouse. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (warehouse) {
    return (
      <section
        aria-label="Warehouse"
        className="rounded-xl border border-line bg-card p-5 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-brand-red/10 text-accent">
              <Building2 className="h-5 w-5" aria-hidden="true" />
            </span>

            <div className="min-w-0">
              <p className="text-xs text-fg-muted">Warehouse</p>
              <h2 className="font-semibold text-fg">{warehouse.name}</h2>
              <p className="mt-0.5 flex items-center gap-1.5 text-sm text-fg-muted">
                <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {warehouse.address}
              </p>
            </div>
          </div>

          <StatusBadge tone={warehouse.is_active ? 'success' : 'danger'}>
            {warehouse.is_active ? 'Active' : 'Inactive'}
          </StatusBadge>
        </div>

        {!warehouse.is_active && (
          <div
            role="status"
            className="mt-4 flex items-start gap-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>
              This warehouse is inactive. The current backend does not provide a warehouse
              activation endpoint, so new machines cannot be registered until it is activated.
            </p>
          </div>
        )}
      </section>
    )
  }

  return (
    <section
      aria-labelledby="warehouse-heading"
      className="rounded-xl border border-line bg-card p-5 shadow-sm sm:p-6"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-brand-red/10 text-accent">
          <Building2 className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 id="warehouse-heading" className="font-semibold text-fg">
            Create your warehouse
          </h2>
          <p className="mt-1 text-sm text-fg-muted">
            No warehouse has been created yet. Create one before registering physical machines.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div className="grid gap-5 md:grid-cols-2">
          <Input
            label="Warehouse name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            minLength={2}
            maxLength={150}
            placeholder="Main warehouse"
            disabled={loading}
          />

          <Input
            label="Address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            required
            minLength={5}
            maxLength={500}
            placeholder="Warehouse address"
            disabled={loading}
          />
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-lg border border-danger-line bg-danger-bg px-4 py-3 text-sm text-danger"
          >
            {error}
          </p>
        )}

        <div className="flex justify-end">
          <Button type="submit" loading={loading} loadingText="Creating...">
            Create warehouse
          </Button>
        </div>
      </form>
    </section>
  )
}