export type SpecRow = [label: string, value: string]

export function parseMachineSpecs(text: string | null): SpecRow[] | null {
  const trimmed = text?.trim()
  if (!trimmed) return null

  try {
    const parsed: unknown = JSON.parse(trimmed)
    if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
      const entries: SpecRow[] = Object.entries(parsed).flatMap(([label, value]) => {
        if (value === null || !label.trim()) return []
        const detail = typeof value === 'string' ? value.trim() : JSON.stringify(value)
        return detail ? [[label, detail]] : []
      })
      return entries.length ? entries : null
    }
  } catch {
    // Older entries use one key and value per line.
  }

  const rows: SpecRow[] = []
  for (const line of trimmed.split('\n').map((line) => line.trim()).filter(Boolean)) {
    const colon = line.indexOf(':')
    if (colon <= 0 || colon === line.length - 1) return null
    rows.push([line.slice(0, colon).trim(), line.slice(colon + 1).trim()])
  }

  return rows.length ? rows : null
}

export function formatSpecLabel(value: string) {
  return value
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\bhxwxd\b/i, '(H × W × D)')
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
}

const priority = [
  /^(?:total |product |storage )?capacity$/i,
  /^(?:overall )?dimensions?\b/i,
  /^(?:temperature(?: range)?|cooling(?: range)?|refrigeration)$/i,
  /^payment(?: methods?| options?)?$/i,
]

export function getKeyMachineSpecs(rows: SpecRow[] | null): SpecRow[] {
  return priority.flatMap((rule) => {
    const row = rows?.find(([label]) => rule.test(formatSpecLabel(label)))
    return row ? [row] : []
  })
}
