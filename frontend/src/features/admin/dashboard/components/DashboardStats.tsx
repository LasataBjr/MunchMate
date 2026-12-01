import { Link } from 'react-router-dom'
import { ClipboardList, FileText, Package, Users, type LucideIcon } from 'lucide-react'

interface Props {
  customers: number
  enquiries: number
  quotations: number
  orders: number
}

export default function DashboardStats({ customers, enquiries, quotations, orders }: Props) {
  const stats: { label: string; value: number; icon: LucideIcon; to: string }[] = [
    { label: 'Total customers', value: customers, icon: Users, to: '/admin/customers' },
    { label: 'Total enquiries', value: enquiries, icon: ClipboardList, to: '/admin/enquiries' },
    { label: 'Total quotations', value: quotations, icon: FileText, to: '/admin/quotations' },
    { label: 'Total orders', value: orders, icon: Package, to: '/admin/orders' },
  ]

  return (
    <section aria-label="Totals">
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, to }) => (
          <li key={label}>
            <Link
              to={to}
              className="flex items-center gap-4 rounded-xl border border-line bg-card p-5 shadow-sm transition-colors hover:bg-hover/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-brand-red/10 text-accent">
                <Icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-sm text-fg-muted">{label}</span>
                <span className="block text-2xl font-extrabold tabular-nums text-fg">
                  {value.toLocaleString()}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}