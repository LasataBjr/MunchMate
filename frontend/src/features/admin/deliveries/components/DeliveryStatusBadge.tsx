import StatusBadge from '../../../../components/ui/StatusBadge'
import { getRecordStatus } from '../../../../utils/recordStatus'

export default function DeliveryStatusBadge({ status }: { status: string }) {
  const { label, tone } = getRecordStatus(status)

  return <StatusBadge tone={tone}>{label}</StatusBadge>
}