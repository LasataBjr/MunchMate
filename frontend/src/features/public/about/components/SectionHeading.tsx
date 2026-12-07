type SectionHeadingProps = {
  eyebrow: string
  title: string
  description?: string
  align?: 'center' | 'left'
}

export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'center',
}: SectionHeadingProps) {
  const centered = align === 'center'

  return (
    <div className={centered ? 'mx-auto max-w-2xl text-center' : 'max-w-xl'}>
      <p
        className={`flex items-center gap-3 text-sm font-semibold text-accent ${
          centered ? 'justify-center' : ''
        }`}
      >
        <span aria-hidden="true" className="h-px w-6 bg-accent" />
        {eyebrow}
        {centered && <span aria-hidden="true" className="h-px w-6 bg-accent" />}
      </p>

      <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-fg sm:text-4xl">{title}</h2>

      {description && <p className="mt-4 leading-7 text-fg-muted">{description}</p>}
    </div>
  )
}