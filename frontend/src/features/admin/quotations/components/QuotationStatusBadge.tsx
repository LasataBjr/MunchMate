import StatusBadge from '../../../../components/ui/StatusBadge'
import { getRecordStatus } from '../../../../utils/recordStatus'

import type { QuotationStatus } from '../types/quotation.types'

export default function QuotationStatusBadge({ status }: { status: QuotationStatus }) {
  const { label, tone } = getRecordStatus(status)

  return <StatusBadge tone={tone}>{label}</StatusBadge>
}