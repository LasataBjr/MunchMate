import { useState } from 'react'
import { Package, Pencil } from 'lucide-react'

import Button from '../../../../components/ui/Button'
import StatusBadge from '../../../../components/ui/StatusBadge'
import { formatNpr } from '../../../../utils/formatPrice'
import { getImageUrl } from '../../../../utils/imageUrl'
import type { AdminMachine } from '../../../public/machine-catalog/types/machine.types'

interface MachineModelsTableProps {
  machines: AdminMachine[]
  onEdit: (machine: AdminMachine) => void
  onToggleStatus: (machine: AdminMachine) => void
}

function Thumb({ machine, className }: { machine: AdminMachine; className: string }) {
  const [failed, setFailed] = useState(false)
  const url = getImageUrl(machine.primary_image)
  const inactive = machine.is_active !== 1

  return (
    <span
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-surface-alt ${className}`}
    >
      {url && !failed ? (
        <img
          src={url}
          alt=""
          loading="lazy"
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover ${inactive ? 'opacity-60 grayscale' : ''}`}
        />
      ) : (
        <Package className="h-5 w-5 text-fg-muted" aria-hidden="true" />
      )}
    </span>
  )
}

function RowActions({
  machine,
  onEdit,
  onToggleStatus,
}: {
  machine: AdminMachine
  onEdit: (machine: AdminMachine) => void
  onToggleStatus: (machine: AdminMachine) => void
}) {
  const isActive = machine.is_active === 1

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        onClick={() => onEdit(machine)}
        aria-label={`Edit ${machine.name}`}
      >
        <Pencil className="h-4 w-4" aria-hidden="true" />
        Edit
      </Button>

      <button
        type="button"
        onClick={() => onToggleStatus(machine)}
        aria-label={`${isActive ? 'Deactivate' : 'Activate'} ${machine.name}`}
        className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red ${
          isActive ? 'text-danger hover:bg-danger-bg' : 'text-success hover:bg-success-bg'
        }`}
      >
        {isActive ? 'Deactivate' : 'Activate'}
      </button>
    </>
  )
}

function MachineModelsTable({ machines, onEdit, onToggleStatus }: MachineModelsTableProps) {
  return (
    <>
      {/* Phones: cards */}
      <ul className="space-y-3 md:hidden">
        {machines.map((machine) => {
          const isActive = machine.is_active === 1

          return (
            <li key={machine.id} className="rounded-xl border border-line bg-card p-4 shadow-sm">
              <div className="flex items-start gap-3">
                <Thumb machine={machine} className="h-14 w-14" />

                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-fg">{machine.name}</p>
                  <p className="font-mono text-xs text-fg-muted">{machine.model_number}</p>
                  <p className="mt-1 text-xs text-fg-muted">{machine.category_name}</p>
                </div>

                <StatusBadge tone={isActive ? 'success' : 'neutral'}>
                  {isActive ? 'Active' : 'Inactive'}
                </StatusBadge>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3">
                <p className="text-lg font-bold tabular-nums text-fg">{formatNpr(machine.price_npr)}</p>
                <div className="flex items-center gap-1">
                  <RowActions machine={machine} onEdit={onEdit} onToggleStatus={onToggleStatus} />
                </div>
              </div>
            </li>
          )
        })}
      </ul>

      {/* Tablet and desktop: table */}
      <div className="hidden overflow-hidden rounded-xl border border-line bg-card shadow-sm md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-line bg-surface-alt text-xs text-fg-muted">
              <tr>
                <th scope="col" className="px-5 py-3 font-semibold">Machine</th>
                <th scope="col" className="px-5 py-3 font-semibold">Model number</th>
                <th scope="col" className="px-5 py-3 font-semibold">Category</th>
                <th scope="col" className="px-5 py-3 text-right font-semibold">Price</th>
                <th scope="col" className="px-5 py-3 font-semibold">Status</th>
                <th scope="col" className="px-5 py-3 text-right font-semibold">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-line">
              {machines.map((machine) => {
                const isActive = machine.is_active === 1

                return (
                  <tr key={machine.id} className="transition-colors hover:bg-hover/60">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Thumb machine={machine} className="h-12 w-12" />
                        <div className="min-w-0">
                          <p className="font-semibold text-fg">{machine.name}</p>
                          <p className="text-xs text-fg-muted">ID {machine.id}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-3 font-mono text-xs text-fg-muted">{machine.model_number}</td>
                    <td className="px-5 py-3 text-fg-muted">{machine.category_name}</td>

                    <td className="px-5 py-3 text-right font-semibold tabular-nums text-fg">
                      {formatNpr(machine.price_npr)}
                    </td>

                    <td className="px-5 py-3">
                      <StatusBadge tone={isActive ? 'success' : 'neutral'}>
                        {isActive ? 'Active' : 'Inactive'}
                      </StatusBadge>
                    </td>

                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <RowActions machine={machine} onEdit={onEdit} onToggleStatus={onToggleStatus} />
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}

export default MachineModelsTable;