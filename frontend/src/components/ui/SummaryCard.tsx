import type { LucideIcon } from 'lucide-react'

type SummaryCardProps = {
  label: string
  value: number
  icon: LucideIcon
  tone?: 'default' | 'success' | 'muted'
  onClick?: () => void
  active?: boolean
}

export default function SummaryCard({
  label,
  value,
  icon: Icon,
  tone = 'default',
  onClick,
  active = false,
}: SummaryCardProps) {
  const iconTile =
    tone === 'success'
      ? 'bg-success-bg text-success'
      : tone === 'muted'
        ? 'bg-hover text-fg-muted'
        : 'bg-brand-red/10 text-accent'

  const body = (
    <>
      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg ${iconTile}`}>
        <Icon className="h-6 w-6" aria-hidden="true" />
      </span>
      <span>
        <span className="block text-sm text-fg-muted">{label}</span>
        <span className="block text-2xl font-extrabold tabular-nums text-fg">{value}</span>
      </span>
    </>
  )

  const base = 'flex w-full items-center gap-4 rounded-xl border bg-card p-5 text-left shadow-sm'

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={active}
        className={`${base} transition-colors hover:bg-hover/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red ${
          active ? 'border-brand-red' : 'border-line'
        }`}
      >
        {body}
      </button>
    )
  }

  return <div className={`${base} border-line`}>{body}</div>
}