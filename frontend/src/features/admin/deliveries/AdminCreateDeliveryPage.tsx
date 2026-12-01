
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import DeliveryForm from "./components/DeliveryForm";

export default function AdminCreateDeliveryPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to="/admin/deliveries"
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-[#C31C2A]"
      >
        <ArrowLeft size={16} />
        Back to deliveries
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Create delivery
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Create a shipment for a paid customer order.
        </p>
      </div>

      <DeliveryForm onCreated={() => undefined} />
    </div>
  );
}
