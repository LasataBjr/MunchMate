import { useRef, type KeyboardEvent } from 'react'
import type { LucideIcon } from 'lucide-react'

export type TabItem = { id: string; label: string; count?: number; icon?: LucideIcon }

type TabsProps = {
  label: string
  // Tab buttons get id `${idPrefix}-tab-${id}` and control the panel `${idPrefix}-panel-${id}`
  idPrefix: string
  items: TabItem[]
  value: string
  onChange: (id: string) => void
}

export default function Tabs({ label, idPrefix, items, value, onChange }: TabsProps) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const current = items.findIndex((item) => item.id === value)
    let next = current

    if (event.key === 'ArrowRight') next = (current + 1) % items.length
    else if (event.key === 'ArrowLeft') next = (current - 1 + items.length) % items.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = items.length - 1
    else return

    event.preventDefault()
    onChange(items[next].id)
    refs.current[next]?.focus()
  }

  return (
    <div
      role="tablist"
      aria-label={label}
      onKeyDown={onKeyDown}
      className="flex overflow-x-auto border-b border-line px-2"
    >
      {items.map((item, index) => {
        const selected = item.id === value
        const Icon = item.icon

        return (
          <button
            key={item.id}
            ref={(element) => {
              refs.current[index] = element
            }}
            id={`${idPrefix}-tab-${item.id}`}
            role="tab"
            type="button"
            aria-selected={selected}
            aria-controls={`${idPrefix}-panel-${item.id}`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(item.id)}
            className={`-mb-px flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-red ${
              selected
                ? 'border-brand-red text-accent'
                : 'border-transparent text-fg-muted hover:text-fg'
            }`}
          >
            {Icon && <Icon className="h-4 w-4" aria-hidden="true" />}
            {item.label}
            {item.count !== undefined && (
              <span
                className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${
                  selected ? 'bg-brand-red/10' : 'bg-hover'
                }`}
              >
                {item.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}