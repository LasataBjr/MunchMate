import type { StatusTone } from '../components/ui/StatusBadge'

const tones: Record<string, StatusTone> = {
  // done or good
  active: 'success',
  accepted: 'success',
  completed: 'success',
  delivered: 'success',
  installed: 'success',
  paid: 'success',
  successful: 'success',
  // in progress or needs attention
  in_progress: 'warning',
  pending: 'warning',
  processing: 'warning',
  reviewing: 'warning',
  awaiting_stock: 'warning',
  partially_delivered: 'warning',
  partially_dispatched: 'warning',
  partially_refunded: 'warning',
  // informational
  new: 'info',
  sent: 'info',
  quoted: 'info',
  confirmed: 'info',
  scheduled: 'info',
  dispatched: 'info',
  stock_reserved: 'info',
  // problems
  rejected: 'danger',
  cancelled: 'danger',
  inactive: 'danger',
  failed: 'danger',
  expired: 'danger',
  unpaid: 'danger',
  // quiet
  draft: 'neutral',
  refunded: 'neutral',
  superseded: 'neutral',
}

// Unknown statuses fall back to a plain grey badge, so a new backend status never breaks a page
export function getRecordStatus(status: string): { label: string; tone: StatusTone } {
  const text = status.replaceAll('_', ' ')

  return {
    label: text.charAt(0).toUpperCase() + text.slice(1),
    tone: tones[status.toLowerCase()] ?? 'neutral',
  }
}