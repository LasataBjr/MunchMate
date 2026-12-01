import { Link } from 'react-router-dom'
import { Boxes, ClipboardList, CreditCard, FileText, ShoppingCart, Users } from 'lucide-react'

const actions = [
  { label: 'Customers', description: 'Manage customer accounts', path: '/admin/customers', icon: Users },
  { label: 'Enquiries', description: 'Review customer enquiries', path: '/admin/enquiries', icon: ClipboardList },
  { label: 'Quotations', description: 'Create and manage quotations', path: '/admin/quotations', icon: FileText },
  { label: 'Orders', description: 'Manage customer orders', path: '/admin/orders', icon: ShoppingCart },
  { label: 'Inventory', description: 'Monitor machine stock', path: '/admin/inventory', icon: Boxes },
  { label: 'Payments', description: 'Monitor payment records', path: '/admin/payments', icon: CreditCard },
]

export default function QuickActions() {
  return (
    <section
      aria-labelledby="quick-actions-heading"
      className="rounded-xl border border-line bg-card p-5 shadow-sm"
    >
      <h2 id="quick-actions-heading" className="font-semibold text-fg">
        Quick links
      </h2>

      <ul className="mt-4 space-y-1">
        {actions.map(({ label, description, path, icon: Icon }) => (
          <li key={path}>
            <Link
              to={path}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-hover focus-visible:outline-2 focus-visible:outline-brand-red"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-red/10 text-accent">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-medium text-fg">{label}</span>
                <span className="block truncate text-xs text-fg-muted">{description}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}