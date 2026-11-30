import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import {
  getAdminOrderById,
  updateOrderStatus,
} from "../../../services/api/orders.api";

import type {
  AdminOrder,
  OrderStatus,
} from "./types/order.types";

import OrderStatusActions from "./components/OrderStatusActions";

function formatNpr(paisa: number) {
  return `NPR ${(paisa / 100).toLocaleString("en-NP", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function getErrorMessage(error: unknown) {
  const apiError = error as {
    response?: { data?: { message?: string } };
  };

  return (
    apiError.response?.data?.message ||
    "Something went wrong. Please try again."
  );
}

function InfoItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="text-xs text-gray-500">{label}</p>
      <p className="mt-1 font-medium text-gray-900 dark:text-white">
        {value}
      </p>
    </div>
  );
}

export default function AdminOrderDetailsPage() {
  const { id } = useParams();

  const [order, setOrder] = useState<AdminOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
      setError("Invalid order ID.");
      setLoading(false);
      return;
    }

    async function loadOrder() {
      try {
        setLoading(true);
        setError("");

        const response = await getAdminOrderById(Number(id));
        setOrder(response.order);
      } catch {
        setError("Unable to load order details.");
      } finally {
        setLoading(false);
      }
    }

    void loadOrder();
  }, [id]);

  async function handleStatusChange(status: OrderStatus) {
    if (!order) return;

    try {
      setUpdating(true);
      setError("");

      const response = await updateOrderStatus(order.id, status);
      setOrder(response.order);
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setUpdating(false);
    }
  }

  if (loading) {
    return (
      <div className="py-16 text-center text-gray-500">
        Loading order details...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="space-y-4">
        <Link
          to="/admin/orders"
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-[#C31C2A]"
        >
          <ArrowLeft size={16} />
          Back to orders
        </Link>

        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {error || "Order not found."}
        </div>
      </div>
    );
  }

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

        <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              {order.order_number}
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Order #{order.id} · Created{" "}
              {new Date(
                order.created_at.replace(" ", "T")
              ).toLocaleString()}
            </p>
          </div>

          <Link
            to={`/admin/quotations/${order.quotation_id}`}
            className="inline-flex items-center justify-center rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
          >
            View quotation #{order.quotation_id}
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {error}
        </div>
      )}

      <section className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          Order management
        </h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <InfoItem
            label="Order status"
            value={order.status.replaceAll("_", " ")}
          />
          <InfoItem
            label="Payment status"
            value={order.payment_status.replaceAll("_", " ")}
          />
          <InfoItem
            label="Fulfilment status"
            value={order.fulfillment_status.replaceAll("_", " ")}
          />
        </div>

        <div className="mt-5 border-t border-gray-200 pt-5 dark:border-gray-700">
          <p className="mb-3 text-sm font-semibold text-gray-700 dark:text-gray-200">
            Available actions
          </p>

          <OrderStatusActions
            order={order}
            loading={updating}
            onStatusChange={handleStatusChange}
          />
        </div>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          Customer information
        </h2>

        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <InfoItem
            label="Customer"
            value={order.company_name || order.customer_name}
          />
          <InfoItem
            label="Email"
            value={order.customer_email}
          />
          <InfoItem
            label="Phone"
            value={order.customer_phone || "Not provided"}
          />
          <InfoItem
            label="Customer ID"
            value={String(order.customer_id)}
          />
          <InfoItem
            label="Quotation ID"
            value={String(order.quotation_id)}
          />
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
        <div className="border-b border-gray-200 p-5 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Ordered machines
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600 dark:bg-gray-800 dark:text-gray-300">
              <tr>
                <th className="px-4 py-3">Machine</th>
                <th className="px-4 py-3">Quantity</th>
                <th className="px-4 py-3">Unit price</th>
                <th className="px-4 py-3">Line total</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {order.items?.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-4">
                    <p className="font-medium text-gray-900 dark:text-white">
                      {item.description}
                    </p>
                    <p className="text-xs text-gray-500">
                      Machine model ID: {item.machine_model_id}
                    </p>
                  </td>

                  <td className="px-4 py-4">{item.quantity}</td>

                  <td className="whitespace-nowrap px-4 py-4">
                    {formatNpr(item.unit_price_paisa)}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 font-semibold">
                    {formatNpr(item.line_total_paisa)}
                  </td>
                </tr>
              ))}

              {(!order.items || order.items.length === 0) && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                    No order items found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          Order amount
        </h2>

        <div className="mt-4 ml-auto max-w-sm space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Subtotal</span>
            <span>{formatNpr(order.subtotal_paisa)}</span>
          </div>

          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Discount</span>
            <span>- {formatNpr(order.discount_paisa)}</span>
          </div>

          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Tax</span>
            <span>{formatNpr(order.tax_amount_paisa)}</span>
          </div>

          <div className="flex justify-between border-t border-gray-200 pt-3 text-lg font-bold dark:border-gray-700">
            <span>Total</span>
            <span className="text-[#C31C2A]">
              {formatNpr(order.total_amount_paisa)}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}