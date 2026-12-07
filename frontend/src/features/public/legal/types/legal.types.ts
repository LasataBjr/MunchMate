export type LegalBlock =
  | string
  | { list: string[] }
  | { definitions: [label: string, text: string][] }
  | { note: string }

export type LegalSection = {
  id: string
  title: string
  blocks: LegalBlock[]
}