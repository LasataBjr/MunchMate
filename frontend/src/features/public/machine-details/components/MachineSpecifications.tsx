import { useState } from 'react'

import Button from '../../../../components/ui/Button'
import { formatSpecLabel, type SpecRow } from '../machineSpecs'

interface MachineSpecificationsProps {
  specifications: string | null
  rows: SpecRow[] | null
}

const COLLAPSED_ROWS = 10

function MachineSpecifications({ specifications, rows }: MachineSpecificationsProps) {
  const [showAll, setShowAll] = useState(false)
  const visibleRows = showAll ? rows : rows?.slice(0, COLLAPSED_ROWS)

  return (
    <section aria-labelledby="specs-heading" className="mt-14 border-t border-line pt-10">
      <h2 id="specs-heading" tabIndex={-1} className="scroll-mt-24 text-xl font-semibold">
        Specifications
      </h2>

      {visibleRows ? (
        <dl id="machine-spec-rows" className="mt-4 grid overflow-hidden rounded-xl border border-line bg-card md:grid-cols-2">
          {visibleRows.map(([label, value], index) => (
            <div
              key={label + '-' + index}
              className="grid min-w-0 grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-start gap-3 border-b border-line px-4 py-3 last:border-b-0 md:odd:border-r md:[&:nth-last-child(2):nth-child(odd)]:border-b-0 sm:px-5"
            >
              <dt className="break-words text-sm text-fg-muted">{formatSpecLabel(label)}</dt>
              <dd className="break-words text-sm font-medium text-fg">{value}</dd>
            </div>
          ))}
        </dl>
      ) : specifications?.trim() ? (
        <p className="mt-4 whitespace-pre-wrap break-words rounded-xl border border-line bg-card p-5 text-sm leading-6 text-fg">
          {specifications}
        </p>
      ) : (
        <p className="mt-3 text-fg-muted">Ask about specifications when requesting a quotation.</p>
      )}

      {rows && rows.length > COLLAPSED_ROWS && (
        <div className="mt-3 text-center">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowAll((open) => !open)}
            aria-controls="machine-spec-rows"
            aria-expanded={showAll}
          >
            {showAll ? 'Show fewer specifications' : 'Show all specifications (' + (rows.length - COLLAPSED_ROWS) + ' more)'}
          </Button>
        </div>
      )}
    </section>
  )
}

export default MachineSpecifications
