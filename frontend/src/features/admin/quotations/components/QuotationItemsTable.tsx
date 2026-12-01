import RecordTable, { type RecordColumn } from '../../../../components/ui/RecordTable'
import { formatPaisa } from '../../../../utils/quotationFormatters'

import type { AdminQuotationItem } from '../types/quotation.types'

interface Props {
  items: AdminQuotationItem[]
}

const columns: RecordColumn<AdminQuotationItem>[] = [
  {
    key: 'machine',
    header: 'Machine',
    render: (item) => (
      <>
        <span className="block">{item.current_machine_name ?? 'Machine'}</span>
        <span className="block font-mono text-xs font-normal text-fg-muted">{item.model_number}</span>
      </>
    ),
  },
  { key: 'description', header: 'Description', render: (item) => item.description },
  { key: 'qty', header: 'Qty', align: 'right', render: (item) => item.quantity },
  {
    key: 'unit',
    header: 'Unit price',
    align: 'right',
    render: (item) => formatPaisa(item.unit_price_paisa),
  },
  {
    key: 'total',
    header: 'Line total',
    align: 'right',
    render: (item) => <span className="font-semibold text-fg">{formatPaisa(item.line_total_paisa)}</span>,
  },
]

export default function QuotationItemsTable({ items }: Props) {
  if (items.length === 0) {
    return <p className="py-6 text-center text-sm text-fg-muted">No quotation items found.</p>
  }

  return (
    <RecordTable
      caption="Quoted machines"
      columns={columns}
      rows={items}
      getKey={(item) => item.id}
    />
  )
}