import { Link } from "react-router-dom";
import { Eye } from "lucide-react";

import type {
  AdminOrder,
  OrderStatus,
  PaymentStatus,
  FulfillmentStatus,
} from "../types/order.types";

interface Props {
  orders: AdminOrder[];
  loading: boolean;
}

function formatNpr(paisa: number) {
  return `NPR ${(paisa / 100).toLocaleString("en-NP", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function statusStyle(status: string) {
  const styles: Record<string, string> = {
    confirmed: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
    processing: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
    completed: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
    cancelled: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
    unpaid: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
    pending: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
    paid: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
    partially_refunded: "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300",
    refunded: "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
    awaiting_stock: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
    stock_reserved: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
    partially_dispatched: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
    partially_delivered: "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300",
    delivered: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
  };

  return styles[status] ?? "bg-gray-100 text-gray-700";
}

function StatusBadge({
  status,
}: {
  status: OrderStatus | PaymentStatus | FulfillmentStatus;
}) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyle(status)}`}
    >
      {status.replaceAll("_", " ")}
    </span>
  );
}

export default function OrdersTable({ orders, loading }: Props) {
  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
      <table className="w-full text-left text-sm">
        <thead className="bg-gray-50 text-gray-600 dark:bg-gray-800 dark:text-gray-300">
          <tr>
            <th className="px-4 py-3">Order</th>
            <th className="px-4 py-3">Customer</th>
            <th className="px-4 py-3">Quotation</th>
            <th className="px-4 py-3">Total</th>
            <th className="px-4 py-3">Order status</th>
            <th className="px-4 py-3">Payment</th>
            <th className="px-4 py-3">Fulfilment</th>
            <th className="px-4 py-3 text-right">Action</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
          {loading ? (
            <tr>
              <td colSpan={8} className="px-4 py-10 text-center text-gray-500">
                Loading orders...
              </td>
            </tr>
          ) : orders.length === 0 ? (
            <tr>
              <td colSpan={8} className="px-4 py-10 text-center text-gray-500">
                No orders found.
              </td>
            </tr>
          ) : (
            orders.map((order) => (
              <tr key={order.id}>
                <td className="px-4 py-4">
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {order.order_number}
                  </p>
                  <p className="text-xs text-gray-500">
                    {new Date(order.created_at.replace(" ", "T")).toLocaleDateString()}
                  </p>
                </td>

                <td className="px-4 py-4">
                  <p className="font-medium text-gray-800 dark:text-gray-200">
                    {order.company_name || order.customer_name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {order.customer_email}
                  </p>
                </td>

                <td className="px-4 py-4">
                  <Link
                    to={`/admin/quotations/${order.quotation_id}`}
                    className="font-medium text-[#C31C2A] hover:underline"
                  >
                    #{order.quotation_id}
                  </Link>
                </td>

                <td className="whitespace-nowrap px-4 py-4 font-medium">
                  {formatNpr(order.total_amount_paisa)}
                </td>

                <td className="px-4 py-4">
                  <StatusBadge status={order.status} />
                </td>

                <td className="px-4 py-4">
                  <StatusBadge status={order.payment_status} />
                </td>

                <td className="px-4 py-4">
                  <StatusBadge status={order.fulfillment_status} />
                </td>

                <td className="px-4 py-4 text-right">
                  <Link
                    to={`/admin/orders/${order.id}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
                  >
                    <Eye size={16} /> View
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