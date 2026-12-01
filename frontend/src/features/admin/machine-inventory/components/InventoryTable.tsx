import RecordTable, { type RecordColumn } from '../../../../components/ui/RecordTable'
import StatusBadge from '../../../../components/ui/StatusBadge'
import { formatDate } from '../../../../utils/formatDate'

import type { InventoryMachine } from '../types/inventory.types'
import { inventoryStatusInfo } from './inventoryStatus'

interface Props {
  inventory: InventoryMachine[]
}

const columns: RecordColumn<InventoryMachine>[] = [
  {
    key: 'serial',
    header: 'Serial number',
    render: (machine) => <span className="font-mono">{machine.serial_number}</span>,
  },
  { key: 'model', header: 'Machine model', render: (machine) => machine.machine_model_name },
  { key: 'warehouse', header: 'Warehouse', render: (machine) => machine.warehouse_name },
  {
    key: 'status',
    header: 'Status',
    render: (machine) => {
      // An unknown status from the backend still shows as a plain badge
      const info = inventoryStatusInfo[machine.status] ?? { label: machine.status, tone: 'neutral' }
      return <StatusBadge tone={info.tone}>{info.label}</StatusBadge>
    },
  },
  {
    key: 'purchase',
    header: 'Purchase date',
    render: (machine) => (machine.purchase_date ? formatDate(machine.purchase_date) : '—'),
  },
  { key: 'registered', header: 'Registered', render: (machine) => formatDate(machine.created_at) },
]

export default function InventoryTable({ inventory }: Props) {
  return (
    <div className="rounded-xl border border-line bg-card p-4 shadow-sm sm:p-5">
      <RecordTable
        caption="Inventory machines"
        columns={columns}
        rows={inventory}
        getKey={(machine) => machine.id}
      />
    </div>
  )
}