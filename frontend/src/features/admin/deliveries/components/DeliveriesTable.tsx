
import { Link } from "react-router-dom";
import { Eye } from "lucide-react";

import type { AdminDelivery } from "../types/delivery.types";
import DeliveryStatusBadge from "../../../../components/ui/StatusBadge";

interface Props {
  deliveries: AdminDelivery[];
  loading: boolean;
}

function formatDate(value: string | null) {
  if (!value) return "Not scheduled";

  const date = new Date(
    value.includes("Z") || value.includes("+")
      ? value
      : `${value.replace(" ", "T")}Z`
  );

  return Number.isNaN(date.getTime())
    ? "Invalid date"
    : date.toLocaleString();
}

export default function DeliveriesTable({ deliveries, loading }: Props) {
  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
      <table className="w-full text-left text-sm">
        <thead className="bg-gray-50 text-gray-600 dark:bg-gray-800 dark:text-gray-300">
          <tr>
            <th className="px-4 py-3">Delivery</th>
            <th className="px-4 py-3">Order</th>
            <th className="px-4 py-3">Destination</th>
            <th className="px-4 py-3">Machines</th>
            <th className="px-4 py-3">Scheduled</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3 text-right">Action</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
          {loading ? (
            <tr>
              <td colSpan={7} className="px-4 py-10 text-center text-gray-500">
                Loading deliveries...
              </td>
            </tr>
          ) : deliveries.length === 0 ? (
            <tr>
              <td colSpan={7} className="px-4 py-10 text-center text-gray-500">
                No deliveries found.
              </td>
            </tr>
          ) : (
            deliveries.map((delivery) => (
              <tr key={delivery.id}>
                <td className="px-4 py-4">
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {delivery.delivery_number}
                  </p>
                  <p className="text-xs text-gray-500">
                    Created {formatDate(delivery.created_at)}
                  </p>
                </td>

                <td className="px-4 py-4 font-medium text-gray-800 dark:text-gray-200">
                  {delivery.order_number}
                </td>

                <td className="px-4 py-4">
                  <p className="font-medium text-gray-800 dark:text-gray-200">
                    {delivery.city}
                  </p>
                  <p className="text-xs text-gray-500">
                    {delivery.district || delivery.province || delivery.country}
                  </p>
                </td>

                <td className="px-4 py-4">
                  <span className="font-medium">
                    {delivery.delivered_items}/{delivery.total_items}
                  </span>
                  <p className="text-xs text-gray-500">Delivered</p>
                </td>

                <td className="px-4 py-4 whitespace-nowrap text-gray-600 dark:text-gray-300">
                  {formatDate(delivery.scheduled_at)}
                </td>

                <td className="px-4 py-4">
                  <DeliveryStatusBadge>{delivery.status}</DeliveryStatusBadge>
                </td>

                <td className="px-4 py-4 text-right">
                  <Link
                    to={`/admin/deliveries/${delivery.id}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
                  >
                    <Eye size={16} />
                    View
                  </Link>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
