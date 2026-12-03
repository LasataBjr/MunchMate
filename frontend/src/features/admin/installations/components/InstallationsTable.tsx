import { Link } from 'react-router-dom'

import RecordTable, { type RecordColumn } from '../../../../components/ui/RecordTable'
import { formatDateTime } from '../../../../utils/formatDate'

import type { Installation } from '../types/installation.types'
import InstallationStatusBadge from './InstallationStatusBadge'

interface Props {
  installations: Installation[]
}

const columns: RecordColumn<Installation>[] = [
  {
    key: 'order',
    header: 'Order',
    render: (installation) => (
      <>
        <Link
          to={`/admin/installations/${installation.id}`}
          className="block font-mono text-accent hover:underline"
        >
          {installation.order_number}
        </Link>
        <span className="block text-xs font-normal text-fg-muted">Installation #{installation.id}</span>
      </>
    ),
  },
  {
    key: 'delivery',
    header: 'Delivery',
    render: (installation) =>
      installation.delivery_number ? (
        <span className="font-mono text-xs">{installation.delivery_number}</span>
      ) : (
        'Multiple / not linked'
      ),
  },
  {
    key: 'location',
    header: 'Location',
    render: (installation) => installation.city || 'Not provided',
  },
  {
    key: 'machines',
    header: 'Machines',
    align: 'right',
    render: (installation) => installation.total_items,
  },
  {
    key: 'installer',
    header: 'Installer',
    render: (installation) => installation.assigned_to_name || 'Not assigned',
  },
  {
    key: 'schedule',
    header: 'Schedule',
    render: (installation) =>
      installation.scheduled_at ? formatDateTime(installation.scheduled_at) : 'Not scheduled',
  },
  {
    key: 'status',
    header: 'Status',
    render: (installation) => <InstallationStatusBadge status={installation.status} />,
  },
]

export default function InstallationsTable({ installations }: Props) {
  return (
    <div className="rounded-xl border border-line bg-card p-4 shadow-sm sm:p-5">
      <RecordTable
        caption="Installations"
        columns={columns}
        rows={installations}
        getKey={(installation) => installation.id}
      />
    </div>
  )
}