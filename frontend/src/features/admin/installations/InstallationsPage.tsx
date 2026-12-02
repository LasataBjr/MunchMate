
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search } from "lucide-react";

import { getAdminInstallations } from "../../../services/api/installations.api";
import { usePageTitle } from '../../../utils/usePageTitle';

import type {
  Installation,
  InstallationStatus,
} from "./types/installation.types";

import StatusBadge from "../../../components/ui/StatusBadge";

const statusOptions: {
  label: string;
  value: "all" | InstallationStatus;
}[] = [
  { label: "All statuses", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Scheduled", value: "scheduled" },
  { label: "In progress", value: "in_progress" },
  { label: "Completed", value: "completed" },
  { label: "Cancelled", value: "cancelled" },
];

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

export default function InstallationsPage() {
  usePageTitle("Installations");
  const [installations, setInstallations] = useState<Installation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | InstallationStatus>("all");

  useEffect(() => {
    async function loadInstallations() {
      try {
        setLoading(true);
        setError("");

        const response = await getAdminInstallations();
        setInstallations(response.data);
      } catch {
        setError("Unable to load installations. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    void loadInstallations();
  }, []);

  const filteredInstallations = useMemo(() => {
    const term = search.toLowerCase().trim();

    return installations.filter((installation) => {
      const matchesSearch =
        !term ||
        installation.order_number.toLowerCase().includes(term) ||
        (installation.delivery_number ?? "").toLowerCase().includes(term) ||
        (installation.city ?? "").toLowerCase().includes(term) ||
        (installation.assigned_to_name ?? "").toLowerCase().includes(term);

      const matchesStatus =
        status === "all" || installation.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [installations, search, status]);

  const pending = installations.filter(
    (item) => item.status === "pending"
  ).length;

  const scheduled = installations.filter(
    (item) => item.status === "scheduled"
  ).length;

  const inProgress = installations.filter(
    (item) => item.status === "in_progress"
  ).length;

  const completed = installations.filter(
    (item) => item.status === "completed"
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Installations
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Assign technicians, schedule machine installations and track progress.
          </p>
        </div>

        <Link
          to="/admin/installations/create"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#C31C2A] px-4 py-2.5 font-semibold text-white hover:bg-[#A31C28]"
        >
          <Plus size={18} />
          Create installation
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: "Total", value: installations.length },
          { label: "Pending", value: pending },
          { label: "Scheduled", value: scheduled },
          { label: "In progress", value: inProgress },
          { label: "Completed", value: completed },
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

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search order, delivery, city or installer..."
            className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-3 text-sm text-gray-900 outline-none focus:border-[#C31C2A] dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
        </div>

        <select
          value={status}
          onChange={(event) =>
            setStatus(event.target.value as "all" | InstallationStatus)
          }
          className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-[#C31C2A] dark:border-gray-700 dark:bg-gray-900 dark:text-white"
        >
          {statusOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
        <table className="w-full min-w-[850px] text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-gray-500 dark:border-gray-700 dark:bg-gray-800">
            <tr>
              <th className="px-5 py-4 font-medium">Order</th>
              <th className="px-5 py-4 font-medium">Delivery</th>
              <th className="px-5 py-4 font-medium">Location</th>
              <th className="px-5 py-4 font-medium">Machines</th>
              <th className="px-5 py-4 font-medium">Installer</th>
              <th className="px-5 py-4 font-medium">Schedule</th>
              <th className="px-5 py-4 font-medium">Status</th>
              <th className="px-5 py-4 font-medium">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {loading ? (
              <tr>
                <td colSpan={8} className="px-5 py-10 text-center text-gray-500">
                  Loading installations...
                </td>
              </tr>
            ) : filteredInstallations.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-5 py-10 text-center text-gray-500">
                  No installations found.
                </td>
              </tr>
            ) : (
              filteredInstallations.map((installation: Installation) => (
                <tr
                  key={installation.id}
                  className="hover:bg-gray-50 dark:hover:bg-gray-800/50"
                >
                  <td className="px-5 py-4 font-medium text-gray-900 dark:text-white">
                    {installation.order_number}
                  </td>

                  <td className="px-5 py-4 text-gray-600 dark:text-gray-300">
                    {installation.delivery_number ?? "Multiple / not linked"}
                  </td>

                  <td className="px-5 py-4 text-gray-600 dark:text-gray-300">
                    {installation.city || "Not provided"}
                  </td>

                  <td className="px-5 py-4 text-gray-600 dark:text-gray-300">
                    {installation.total_items}
                  </td>

                  <td className="px-5 py-4 text-gray-600 dark:text-gray-300">
                    {installation.assigned_to_name || "Not assigned"}
                  </td>

                  <td className="px-5 py-4 text-gray-600 dark:text-gray-300">
                    {formatDate(installation.scheduled_at)}
                  </td>

                  <td className="px-5 py-4">
                    <StatusBadge>{installation.status}</StatusBadge>
                  </td>

                  <td className="px-5 py-4">
                    <Link
                      to={`/admin/installations/${installation.id}`}
                      className="font-medium text-[#C31C2A] hover:underline"
                    >
                      View details
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {!loading && (
        <p className="text-sm text-gray-500">
          Showing {filteredInstallations.length} of {installations.length} installations.
        </p>
      )}
    </div>
  );
}
