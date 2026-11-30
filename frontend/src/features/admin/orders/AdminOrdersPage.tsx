import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";

import { getAdminOrders } from "../../../services/api/orders.api";

import type { AdminOrder } from "./types/order.types";

import OrdersTable from "./components/OrdersTable";
import OrderFilters from "./components/OrderFilters";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [paymentStatus, setPaymentStatus] = useState("all");

  useEffect(() => {
    async function loadOrders() {
      try {
        setLoading(true);
        setError("");

        const response = await getAdminOrders();
        setOrders(response.orders);
      } catch {
        setError("Unable to load orders. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    void loadOrders();
  }, []);

  const filteredOrders = useMemo(() => {
    const term = search.toLowerCase().trim();

    return orders.filter((order) => {
      const matchesSearch =
        !term ||
        order.order_number.toLowerCase().includes(term) ||
        order.customer_name.toLowerCase().includes(term) ||
        order.customer_email.toLowerCase().includes(term) ||
        (order.company_name ?? "").toLowerCase().includes(term);

      const matchesStatus =
        status === "all" || order.status === status;

      const matchesPayment =
        paymentStatus === "all" ||
        order.payment_status === paymentStatus;

      return matchesSearch && matchesStatus && matchesPayment;
    });
  }, [orders, search, status, paymentStatus]);

  const totalOrders = orders.length;
  const activeOrders = orders.filter(
    (order) =>
      order.status === "confirmed" || order.status === "processing"
  ).length;
  const completedOrders = orders.filter(
    (order) => order.status === "completed"
  ).length;
  const cancelledOrders = orders.filter(
    (order) => order.status === "cancelled"
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Orders
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage customer orders, payments and fulfilment.
          </p>
        </div>

        <Link
          to="/admin/orders/create"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#C31C2A] px-4 py-2.5 font-semibold text-white hover:bg-[#A31C28]"
        >
          <Plus size={18} />
          Create order
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total orders", value: totalOrders },
          { label: "Active orders", value: activeOrders },
          { label: "Completed", value: completedOrders },
          { label: "Cancelled", value: cancelledOrders },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900"
          >
            <p className="text-sm text-gray-500">{item.label}</p>
            <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <OrderFilters
        search={search}
        status={status}
        paymentStatus={paymentStatus}
        onSearchChange={setSearch}
        onStatusChange={setStatus}
        onPaymentStatusChange={setPaymentStatus}
      />

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {error}
        </div>
      )}

      <OrdersTable
        orders={filteredOrders}
        loading={loading}
      />

      {!loading && (
        <p className="text-sm text-gray-500">
          Showing {filteredOrders.length} of {orders.length} orders.
        </p>
      )}
    </div>
  );
}