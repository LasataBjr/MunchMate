import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

import DeliveryForm from './components/DeliveryForm'
import { usePageTitle } from '../../../utils/usePageTitle';

export default function AdminCreateDeliveryPage() {
  usePageTitle("Create delivery");
  return (
    <div>
      <Link
        to="/admin/deliveries"
        className="inline-flex items-center gap-2 text-sm font-medium text-fg-muted transition-colors hover:text-accent"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Deliveries
      </Link>

      <div className="mt-4">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Create delivery</h1>
        <p className="mt-1 text-sm text-fg-muted">Create a shipment for a paid customer order.</p>
      </div>

      <div className="mt-8">
        <DeliveryForm />
      </div>
    </div>
  )
}