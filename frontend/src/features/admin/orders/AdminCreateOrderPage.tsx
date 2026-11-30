import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import CreateOrderForm from "./components/CreateOrderForm";

export default function AdminCreateOrderPage() {
  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/admin/orders"
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-[#C31C2A]"
        >
          <ArrowLeft size={16} />
          Back to orders
        </Link>

        <h1 className="mt-4 text-2xl font-bold text-gray-900 dark:text-white">
          Create order
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Create an order from an accepted customer quotation.
        </p>
      </div>

      <CreateOrderForm />
    </div>
  );
}