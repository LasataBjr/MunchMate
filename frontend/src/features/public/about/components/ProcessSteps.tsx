import type { LucideIcon } from 'lucide-react'

export type ProcessStep = { icon: LucideIcon; title: string; description: string }

export default function ProcessSteps({ steps }: { steps: ProcessStep[] }) {
  return (
    <ol className="grid gap-x-8 lg:grid-cols-4">
      {steps.map(({ icon: Icon, title, description }, index) => {
        const last = index === steps.length - 1

        return (
          <li
            key={title}
            className="relative flex gap-5 pb-10 last:pb-0 lg:flex-col lg:items-center lg:pb-0 lg:text-center"
          >
            {/* Phones: vertical line to the next step */}
            {!last && (
              <span
                aria-hidden="true"
                className="absolute left-7 top-[3.75rem] h-[calc(100%-4rem)] w-0.5 -translate-x-1/2 bg-gradient-to-b from-brand-red/50 to-line lg:hidden"
              />
            )}

            {/* Large screens: horizontal line to the next step */}
            {!last && (
              <span
                aria-hidden="true"
                className="absolute left-[calc(50%+2.25rem)] top-7 hidden h-0.5 w-[calc(100%-2.5rem)] bg-gradient-to-r from-brand-red/50 to-line lg:block"
              />
            )}

            <span className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand-red text-white shadow-lg shadow-brand-red/25">
              <Icon className="h-6 w-6" aria-hidden="true" />
              <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-surface bg-card text-xs font-bold text-accent">
                {index + 1}
              </span>
            </span>

            <div className="lg:mt-5">
              <h3 className="text-lg font-semibold text-fg">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-fg-muted">{description}</p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}