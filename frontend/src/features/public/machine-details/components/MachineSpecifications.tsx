import { useState } from 'react'
import {
  Boxes,
  CreditCard,
  Layers,
  Monitor,
  Palette,
  Ruler,
  Settings2,
  ShieldCheck,
  Snowflake,
  Thermometer,
  Weight,
  Wifi,
  Zap,
  type LucideIcon,
} from 'lucide-react'

import Button from '../../../../components/ui/Button'

interface MachineSpecificationsProps {
  specifications: string | null
}

type SpecRow = [label: string, value: string]

function parseSpecs(text: string): SpecRow[] | null {
  const trimmed = text.trim()

  if (!trimmed) return null

  // First, try parsing JSON.
  try {
    const parsed: unknown = JSON.parse(trimmed)

    if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
      const entries = Object.entries(parsed)

      if (entries.length === 0) return null

      return entries.map(([key, value]) => [
        key,
        typeof value === 'string' ? value : JSON.stringify(value),
      ])
    }
  } catch {
    // Not JSON. Try the older Key: Value format below.
  }

  // Support the existing Key: Value format.
  const lines = trimmed
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

  if (lines.length === 0) return null

  const rows: SpecRow[] = []

  for (const line of lines) {
    const colon = line.indexOf(':')

    if (colon <= 0 || colon === line.length - 1) return null

    rows.push([line.slice(0, colon).trim(), line.slice(colon + 1).trim()])
  }

  return rows
}

function formatLabel(value: string) {
  return value
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
}

// The first matching word in a label decides its icon
const iconRules: [RegExp, LucideIcon][] = [
  [/capacity|selection|slot|canister|item/i, Boxes],
  [/power|voltage|watt|energy/i, Zap],
  [/dimension|size|height|width|depth/i, Ruler],
  [/weight/i, Weight],
  [/cool|refrigerat|freez/i, Snowflake],
  [/temperature|heat|hot/i, Thermometer],
  [/payment|pay|coin|card|qr/i, CreditCard],
  [/display|screen|touch/i, Monitor],
  [/wifi|network|connect|remote|telemetry/i, Wifi],
  [/warranty|guarantee/i, ShieldCheck],
  [/colou?r|finish/i, Palette],
  [/material|body|build/i, Layers],
]

function iconFor(label: string): LucideIcon | null {
  return iconRules.find(([pattern]) => pattern.test(label))?.[1] ?? null
}

const MAX_TILES = 4
const MAX_TILE_VALUE = 28 // longer values do not fit a tile and stay in the list
const COLLAPSED_ROWS = 10

function MachineSpecifications({ specifications }: MachineSpecificationsProps) {
  const [showAll, setShowAll] = useState(false)

  const rows = specifications ? parseSpecs(specifications) : null

  // Nothing readable as rows: still show the text, never hide information
  if (specifications && !rows) {
    return (
      <section aria-labelledby="specs-heading">
        <h2 id="specs-heading" className="text-xl font-semibold">
          Specifications
        </h2>
        <div className="mt-4 whitespace-pre-wrap break-words rounded-xl border border-line bg-card p-5 text-sm leading-6 text-fg">
          {specifications}
        </div>
      </section>
    )
  }

  if (!rows) {
    return (
      <section aria-labelledby="specs-heading">
        <h2 id="specs-heading" className="text-xl font-semibold">
          Specifications
        </h2>
        <p className="mt-3 text-fg-muted">Specifications are not available yet.</p>
      </section>
    )
  }

  // Pick up to four short values for the tiles, preferring ones that have a clear icon
  const fits = (index: number) => rows[index][1].length <= MAX_TILE_VALUE
  const withIcon = rows.map((_, i) => i).filter((i) => fits(i) && iconFor(rows[i][0]))
  const withoutIcon = rows.map((_, i) => i).filter((i) => fits(i) && !iconFor(rows[i][0]))
  const tileIndexes = [...withIcon, ...withoutIcon].slice(0, MAX_TILES)

  const tiles = tileIndexes.map((i) => rows[i])
  const rest = rows.filter((_, i) => !tileIndexes.includes(i))

  const visibleRest = showAll ? rest : rest.slice(0, COLLAPSED_ROWS)
  const hiddenCount = rest.length - visibleRest.length

  return (
    <section aria-labelledby="specs-heading">
      <h2 id="specs-heading" className="text-xl font-semibold">
        Specifications
      </h2>
      <p className="mt-1 text-sm text-fg-muted">The key details of this machine.</p>

      {tiles.length > 0 && (
        <dl className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {tiles.map(([label, value], index) => {
            const Icon = iconFor(label) ?? Settings2

            return (
              <div
                key={`${label}-${index}`}
                className="rounded-xl border border-line bg-card p-4 shadow-sm"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-red/10 text-accent">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <dd className="mt-3 break-words text-lg font-bold leading-snug text-fg">{value}</dd>
                <dt className="mt-0.5 text-xs text-fg-muted">{formatLabel(label)}</dt>
              </div>
            )
          })}
        </dl>
      )}

      {rest.length > 0 && (
        <div className="mt-6">
          <h3 className="text-sm font-semibold text-fg">Full specifications</h3>

          <dl className="mt-3 grid overflow-hidden rounded-xl border border-line bg-card md:grid-cols-2">
            {visibleRest.map(([label, value], index) => (
              <div
                key={`${label}-${index}`}
                className="flex items-baseline justify-between gap-4 border-b border-line px-5 py-3 transition-colors last:border-b-0 hover:bg-hover/60 md:[&:nth-last-child(2):nth-child(odd)]:border-b-0 md:odd:border-r"
              >
                <dt className="text-sm text-fg-muted">{formatLabel(label)}</dt>
                <dd className="break-words text-right text-sm font-medium text-fg">{value}</dd>
              </div>
            ))}
          </dl>

          {rest.length > COLLAPSED_ROWS && (
            <div className="mt-3 text-center">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowAll((open) => !open)}
                aria-expanded={showAll}
              >
                {showAll ? 'Show fewer' : `Show all specifications (${hiddenCount} more)`}
              </Button>
            </div>
          )}
        </div>
      )}
    </section>
  )
}

export default MachineSpecifications;