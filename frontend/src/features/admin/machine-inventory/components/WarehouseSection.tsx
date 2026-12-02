
import { useState, type FormEvent } from 'react'
import { AlertTriangle, Building2, MapPin, Plus } from 'lucide-react'

import Button from '../../../../components/ui/Button'
import Input from '../../../../components/ui/Input'
import StatusBadge from '../../../../components/ui/StatusBadge'
import { createWarehouse } from '../../../../services/api/inventory.api'

import type { Warehouse } from '../types/inventory.types'

interface Props {
  warehouses: Warehouse[]
  onCreated: (warehouse: Warehouse) => void
}

export default function WarehouseSection({ warehouses, onCreated }: Props) {
  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(false)

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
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
      setFormOpen(false)
    } catch {
      setError('Unable to create warehouse. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="rounded-xl border border-line bg-card p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-fg">Warehouse management</h2>
          <p className="mt-1 text-sm text-fg-muted">
            Manage your warehouse locations and their availability.
          </p>
        </div>

        <Button
          type="button"
          onClick={() => setFormOpen((previous) => !previous)}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add warehouse
        </Button>
      </div>

      <div className="mt-5 space-y-3">
        {warehouses.length === 0 ? (
          <div className="rounded-lg border border-dashed border-line p-6 text-center">
            <Building2 className="mx-auto h-8 w-8 text-fg-muted" />
            <p className="mt-2 font-medium text-fg">No warehouses yet</p>
            <p className="mt-1 text-sm text-fg-muted">
              Create your first warehouse to start registering machines.
            </p>
          </div>
        ) : (
          warehouses.map((warehouse) => (
            <div
              key={warehouse.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-line p-4"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-red/10 text-accent">
                  <Building2 className="h-5 w-5" aria-hidden="true" />
                </span>

                <div className="min-w-0">
                  <p className="font-semibold text-fg">{warehouse.name}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-fg-muted">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    {warehouse.address}
                  </p>
                </div>
              </div>

              <StatusBadge tone={warehouse.is_active ? 'success' : 'danger'}>
                {warehouse.is_active ? 'Active' : 'Inactive'}
              </StatusBadge>

              {!warehouse.is_active && (
                <div className="flex w-full items-start gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-500/10 dark:text-amber-200">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <p>This warehouse is inactive and cannot receive new machines.</p>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {formOpen && (
        <form onSubmit={handleSubmit} className="mt-5 space-y-5 border-t border-line pt-5">
          <h3 className="font-semibold text-fg">Create a new warehouse</h3>

          <div className="grid gap-5 md:grid-cols-2">
            <Input
              label="Warehouse name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              minLength={2}
              maxLength={150}
              placeholder="Pokhara Warehouse"
              disabled={loading}
            />

            <Input
              label="Address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
              minLength={5}
              maxLength={500}
              placeholder="Pokhara, Nepal"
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

          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setFormOpen(false)
                setError('')
              }}
              disabled={loading}
            >
              Cancel
            </Button>

            <Button type="submit" loading={loading} loadingText="Creating...">
              Create warehouse
            </Button>
          </div>
        </form>
      )}
    </section>
  )
}
