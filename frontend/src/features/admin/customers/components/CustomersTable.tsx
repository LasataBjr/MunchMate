import { ArrowRight, Mail, Phone } from 'lucide-react'

import Avatar from '../../../../components/ui/Avatar'
import Button from '../../../../components/ui/Button'
import { formatDate } from '../../../../utils/formatDate'
import type { AdminCustomer } from '../types/customer.types'
import { AccountBadge, CustomerTypePill } from './CustomerBadges'

interface CustomersTableProps {
  customers: AdminCustomer[]
  onView: (customer: AdminCustomer) => void
}

function ViewButton({
  customer,
  onView,
}: {
  customer: AdminCustomer
  onView: (customer: AdminCustomer) => void
}) {
  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={() => onView(customer)}
      aria-label={`View ${customer.name}`}
    >
      View
      <ArrowRight className="h-4 w-4" aria-hidden="true" />
    </Button>
  )
}

function CustomersTable({ customers, onView }: CustomersTableProps) {
  return (
    <>
      {/* Phones: cards */}
      <ul className="space-y-3 md:hidden">
        {customers.map((customer) => (
          <li key={customer.id} className="rounded-xl border border-line bg-card p-4 shadow-sm">
            <div className="flex items-start gap-3">
              <Avatar name={customer.name} />

              <div className="min-w-0 flex-1">
                <p className="font-semibold text-fg">{customer.name}</p>
                <p className="text-xs text-fg-muted">
                  {customer.company_name || `Customer #${customer.id}`}
                </p>
              </div>

              <CustomerTypePill type={customer.customer_type} />
            </div>

            <div className="mt-4 space-y-2 text-sm text-fg-muted">
              <p className="flex items-center gap-2 break-all">
                <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                {customer.email}
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                {customer.phone || 'No phone'}
              </p>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3">
              <div className="space-y-1.5">
                <AccountBadge status={customer.account_is_active} />
                <p className="text-xs text-fg-muted">Joined {formatDate(customer.created_at)}</p>
              </div>

              <ViewButton customer={customer} onView={onView} />
            </div>
          </li>
        ))}
      </ul>

      {/* Tablet and desktop: table */}
      <div className="hidden overflow-hidden rounded-xl border border-line bg-card shadow-sm md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-line bg-surface-alt text-xs text-fg-muted">
              <tr>
                <th scope="col" className="px-5 py-3 font-semibold">Customer</th>
                <th scope="col" className="px-5 py-3 font-semibold">Contact</th>
                <th scope="col" className="px-5 py-3 font-semibold">Type</th>
                <th scope="col" className="px-5 py-3 font-semibold">Login account</th>
                <th scope="col" className="px-5 py-3 font-semibold">Registered</th>
                <th scope="col" className="px-5 py-3 text-right font-semibold">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-line">
              {customers.map((customer) => (
                <tr key={customer.id} className="transition-colors hover:bg-hover/60">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={customer.name} />
                      <div className="min-w-0">
                        <p className="font-semibold text-fg">{customer.name}</p>
                        <p className="text-xs text-fg-muted">
                          {customer.company_name || `Customer #${customer.id}`}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-3">
                    <div className="space-y-1 text-fg-muted">
                      <p className="flex items-center gap-2">
                        <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        {customer.email}
                      </p>
                      <p className="flex items-center gap-2">
                        <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        {customer.phone || 'No phone'}
                      </p>
                    </div>
                  </td>

                  <td className="px-5 py-3">
                    <CustomerTypePill type={customer.customer_type} />
                  </td>

                  <td className="px-5 py-3">
                    <AccountBadge status={customer.account_is_active} />
                  </td>

                  <td className="px-5 py-3 text-fg-muted">{formatDate(customer.created_at)}</td>

                  <td className="px-5 py-3 text-right">
                    <ViewButton customer={customer} onView={onView} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}

export default CustomersTable;