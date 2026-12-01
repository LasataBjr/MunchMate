
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";

import { getAdminDeliveries } from "../../../services/api/deliveries.api";

import type { AdminDelivery } from "./types/delivery.types";

import DeliveryFilters from "./components/DeliveryFilters";
import DeliveriesTable from "./components/DeliveriesTable";

export default function AdminDeliveriesPage() {
  const [deliveries, setDeliveries] = useState<AdminDelivery[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  useEffect(() => {
    async function loadDeliveries() {
      try {
        setLoading(true);
        setError("");

        const response = await getAdminDeliveries();
        setDeliveries(response.data);
      } catch {
        setError("Unable to load deliveries. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    void loadDeliveries();
  }, []);

  const filteredDeliveries = useMemo(() => {
    const term = search.toLowerCase().trim();

    return deliveries.filter((delivery) => {
      const matchesSearch =
        !term ||
        delivery.delivery_number.toLowerCase().includes(term) ||
        delivery.order_number.toLowerCase().includes(term) ||
        delivery.city.toLowerCase().includes(term) ||
        (delivery.tracking_reference ?? "").toLowerCase().includes(term);

      const matchesStatus =
        status === "all" || delivery.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [deliveries, search, status]);

  const pending = deliveries.filter(
    (delivery) => delivery.status === "pending"
  ).length;

  const inProgress = deliveries.filter(
    (delivery) =>
      delivery.status === "scheduled" ||
      delivery.status === "dispatched" ||
      delivery.status === "partially_delivered"
  ).length;

  const completed = deliveries.filter(
    (delivery) => delivery.status === "delivered"
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Deliveries
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Create shipments, dispatch machines and track delivery progress.
          </p>
        </div>

        <Link
          to="/admin/deliveries/create"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#C31C2A] px-4 py-2.5 font-semibold text-white hover:bg-[#A31C28]"
        >
          <Plus size={18} />
          Create delivery
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total deliveries", value: deliveries.length },
          { label: "Pending", value: pending },
          { label: "In progress", value: inProgress },
          { label: "Delivered", value: completed },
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

      <DeliveryFilters
        search={search}
        status={status}
        onSearchChange={setSearch}
        onStatusChange={setStatus}
      />

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {error}
        </div>
      )}

      <DeliveriesTable
        deliveries={filteredDeliveries}
        loading={loading}
      />

      {!loading && (
        <p className="text-sm text-gray-500">
          Showing {filteredDeliveries.length} of {deliveries.length} deliveries.
        </p>
      )}
    </div>
  );
}
