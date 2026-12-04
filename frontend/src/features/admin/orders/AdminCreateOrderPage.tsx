import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

import CreateOrderForm from './components/CreateOrderForm'
import { usePageTitle } from '../../../utils/usePageTitle';

export default function AdminCreateOrderPage() {
  usePageTitle("Create order");
  const [params] = useSearchParams()
  const quotationId = params.get('quotationId') ?? ''
  return (
    <div>
      <Link
        to="/admin/orders"
        className="inline-flex items-center gap-2 text-sm font-medium text-fg-muted transition-colors hover:text-accent"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Orders
      </Link>

      <div className="mt-4">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Create order</h1>
        <p className="mt-1 text-sm text-fg-muted">Create an order from an accepted customer quotation.</p>
      </div>

      <div className="mt-8">
        <CreateOrderForm key={quotationId} initialQuotationId={quotationId} />
      </div>
    </div>
  )
}
