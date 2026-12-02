import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

import Container from './Container'

type PageHeaderProps = {
  title: ReactNode
  description?: string
  align?: 'center' | 'left'
  icon?: LucideIcon
  children?: ReactNode // optional extra content under the description, such as buttons
}

const dotMask = 'radial-gradient(ellipse 70% 100% at 50% 0%, black 0%, transparent 75%)'

export default function PageHeader({
  title,
  description,
  align = 'center',
  icon: Icon,
  children,
}: PageHeaderProps) {
  const centered = align === 'center'

  return (
    <header className="relative overflow-hidden bg-surface-alt">
      {/* Layer 1: soft glow that follows the theme's accent colour */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(60% 90% at 50% 0%, color-mix(in srgb, var(--accent) 14%, transparent), transparent)',
        }}
      />

      {/* Layer 2: dot grid, fading away from the top centre */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, var(--line) 1px, transparent 0)',
          backgroundSize: '22px 22px',
          maskImage: dotMask,
          WebkitMaskImage: dotMask,
        }}
      />

      {/* Layer 3: large faded icon on wide screens */}
      {Icon && (
        <Icon
          aria-hidden="true"
          className="absolute -right-6 top-1/2 hidden h-64 w-64 -translate-y-1/2 rotate-12 text-accent/10 lg:block"
        />
      )}

      {/* Curved bottom edge, drawn in the page background colour */}
      <svg
        viewBox="0 0 1440 48"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-8 w-full text-surface sm:h-12"
      >
        <path fill="currentColor" d="M0 32C240 0 480 0 720 16C960 32 1200 40 1440 16V48H0Z" />
      </svg>

      <Container className={`relative pb-16 pt-12 sm:pb-20 sm:pt-16 ${centered ? 'text-center' : ''}`}>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>

        {description && (
          <p className={`mt-4 max-w-2xl leading-7 text-fg-muted ${centered ? 'mx-auto' : ''}`}>
            {description}
          </p>
        )}

        {children && <div className="mt-6">{children}</div>}
      </Container>
    </header>
  )
}