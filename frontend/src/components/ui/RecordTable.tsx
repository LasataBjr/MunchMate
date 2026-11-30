import type { ReactNode } from 'react'

export type RecordColumn<T> = {
  key: string
  header: string
  render: (row: T) => ReactNode
  align?: 'left' | 'right'
}

type RecordTableProps<T> = {
  caption: string
  columns: RecordColumn<T>[]
  rows: T[]
  getKey: (row: T) => string | number
}

function RecordTable<T>({ caption, columns, rows, getKey }: RecordTableProps<T>) {
  const [first, ...rest] = columns

  return (
    <>
      {/* Phones: the first column is the title, the rest become label and value pairs */}
      <ul aria-label={caption} className="divide-y divide-line md:hidden">
        {rows.map((row) => (
          <li key={getKey(row)} className="py-4 first:pt-0 last:pb-0">
            <div className="font-semibold text-fg">{first.render(row)}</div>

            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              {rest.map((column) => (
                <div key={column.key}>
                  <dt className="text-xs text-fg-muted">{column.header}</dt>
                  <dd className="mt-0.5 text-fg">{column.render(row)}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>

      {/* Tablet and desktop: table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead className="border-b border-line text-xs text-fg-muted">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={`px-4 py-3 font-semibold ${column.align === 'right' ? 'text-right' : ''}`}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-line">
            {rows.map((row) => (
              <tr key={getKey(row)} className="transition-colors hover:bg-hover/60">
                {columns.map((column, index) => (
                  <td
                    key={column.key}
                    className={`px-4 py-3 ${
                      index === 0 ? 'font-semibold text-fg' : 'text-fg-muted'
                    } ${column.align === 'right' ? 'text-right tabular-nums' : ''}`}
                  >
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

export default RecordTable