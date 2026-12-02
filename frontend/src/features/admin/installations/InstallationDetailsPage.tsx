
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CalendarClock, CheckCircle, Play, Save } from "lucide-react";

import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";
import StatusBadge from "../../../components/ui/StatusBadge";
import { usePageTitle } from '../../../utils/usePageTitle';

import {
  getAdminInstallations,
  getAdminInstallationById,
  assignInstallationItems,
  updateInstallationSchedule,
  startInstallation,
  completeInstallation,
} from "../../../services/api/installations.api";

import {
  getAdminDeliveries,
  getAdminDeliveryById,
} from "../../../services/api/deliveries.api";

import type { InstallationDetails } from "./types/installation.types";
import type { AdminDeliveryItem } from "../deliveries/types/delivery.types";

interface AvailableInstallationItem {
  reservation_id: number;
  serial_number: string;
  machine_model_id: number;
  delivery_number: string;
  delivered_at: string | null;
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

function toDateTimeLocal(value: string | null) {
  if (!value) return "";

  const date = new Date(
    value.includes("Z") || value.includes("+")
      ? value
      : `${value.replace(" ", "T")}Z`
  );

  if (Number.isNaN(date.getTime())) return "";

  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  );

  return localDate.toISOString().slice(0, 16);
}

export default function InstallationDetailsPage() {
  usePageTitle("Installation details");
  const { id } = useParams<{ id: string }>();

  const [installation, setInstallation] =
    useState<InstallationDetails | null>(null);

  const [availableItems, setAvailableItems] =
    useState<AvailableInstallationItem[]>([]);

  const [selectedReservations, setSelectedReservations] =
    useState<number[]>([]);

  const [scheduledAt, setScheduledAt] = useState("");

  const [loading, setLoading] = useState(true);
  const [itemsLoading, setItemsLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const loadInstallation = useCallback(async () => {
    if (!id) return;

    try {
      setLoading(true);
      setError("");

      const response = await getAdminInstallationById(Number(id));

      setInstallation(response.data);
      setScheduledAt(toDateTimeLocal(response.data.scheduled_at));
    } catch {
      setError("Unable to load installation details.");
    } finally {
      setLoading(false);
    }
  }, [id]);

    const loadAvailableItems = useCallback(async () => {
    if (!installation) return;

    try {
        setItemsLoading(true);
        setActionError("");

        // Get all installations.
        const installationsResponse = await getAdminInstallations();

        // Find other installations belonging to this order.
        const otherInstallations = installationsResponse.data.filter(
        (item) =>
            item.order_id === installation.order_id &&
            item.id !== installation.id
        );

        // Get the details of those installations.
        const otherInstallationDetails = await Promise.all(
        otherInstallations.map((item) =>
            getAdminInstallationById(item.id)
        )
        );

        // Collect reservations already assigned elsewhere.
        const assignedReservationIds = new Set<number>(
        installation.items.map((item) => item.reservation_id)
        );

        otherInstallationDetails.forEach((response) => {
        response.data.items.forEach((item) => {
            assignedReservationIds.add(item.reservation_id);
        });
        });

        // Load deliveries belonging to this order.
        const deliveriesResponse = await getAdminDeliveries();

        const relevantDeliveries = deliveriesResponse.data.filter(
        (delivery) =>
            delivery.order_id === installation.order_id &&
            (
            installation.delivery_id === null ||
            delivery.id === installation.delivery_id
            )
        );

        const deliveryDetails = await Promise.all(
        relevantDeliveries.map((delivery) =>
            getAdminDeliveryById(delivery.id)
        )
        );

        // Keep only delivered machines not assigned to any installation.
        const candidates: AvailableInstallationItem[] = [];

        deliveryDetails.forEach((response, index) => {
        const delivery = relevantDeliveries[index];

        response.data.items.forEach((item: AdminDeliveryItem) => {
            if (
            item.status !== "delivered" ||
            assignedReservationIds.has(item.reservation_id)
            ) {
            return;
            }

            candidates.push({
            reservation_id: item.reservation_id,
            serial_number: item.serial_number,
            machine_model_id: item.machine_model_id,
            delivery_number: delivery.delivery_number,
            delivered_at: item.delivered_at,
            });
        });
        });

        setAvailableItems(candidates);
    } catch {
        setActionError("Unable to load available delivered machines.");
    } finally {
        setItemsLoading(false);
    }
    }, [installation]);

  useEffect(() => {
    void loadInstallation();
  }, [loadInstallation]);

  useEffect(() => {
    if (installation) {
      void loadAvailableItems();
    }
  }, [installation, loadAvailableItems]);

  function toggleReservation(id: number) {
    setSelectedReservations((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  async function handleAssignItems() {
    if (!installation || selectedReservations.length === 0) return;

    try {
      setActionLoading(true);
      setActionError("");
      setSuccessMessage("");

      await assignInstallationItems(installation.id, {
        reservation_ids: selectedReservations,
      });

      setSelectedReservations([]);
      setSuccessMessage("Machines assigned successfully.");

      await loadInstallation();
    } catch {
      setActionError(
        "Unable to assign machines. Make sure they are delivered and not assigned to another installation."
      );
    } finally {
      setActionLoading(false);
    }
  }

  async function handleSchedule() {
    if (!installation || !scheduledAt) {
      setActionError("Please select an installation date and time.");
      return;
    }

    try {
      setActionLoading(true);
      setActionError("");
      setSuccessMessage("");

      await updateInstallationSchedule(installation.id, {
        scheduled_at: new Date(scheduledAt).toISOString(),
      });

      setSuccessMessage("Installation schedule saved.");

      await loadInstallation();
    } catch {
      setActionError("Unable to update installation schedule.");
    } finally {
      setActionLoading(false);
    }
  }

  async function handleStart() {
    if (!installation) return;

    if (!window.confirm("Start this installation now?")) return;

    try {
      setActionLoading(true);
      setActionError("");
      setSuccessMessage("");

      await startInstallation(installation.id);

      setSuccessMessage("Installation started successfully.");

      await loadInstallation();
    } catch {
      setActionError(
        "Unable to start installation. Make sure it is scheduled and has assigned machines."
      );
    } finally {
      setActionLoading(false);
    }
  }

  async function handleComplete() {
    if (!installation) return;

    const confirmed = window.confirm(
      "Mark this installation as completed? Confirm that all assigned machines have been installed."
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);
      setActionError("");
      setSuccessMessage("");

      await completeInstallation(installation.id);

      setSuccessMessage("Installation completed successfully.");

      await loadInstallation();
    } catch {
      setActionError(
        "Unable to complete installation. Make sure it is in progress and has assigned machines."
      );
    } finally {
      setActionLoading(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-gray-500">Loading installation...</p>;
  }

  if (error || !installation) {
    return (
      <div className="space-y-4">
        <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {error || "Installation not found."}
        </p>

        <Link
          to="/admin/installations"
          className="text-sm text-[#C31C2A] hover:underline"
        >
          Back to installations
        </Link>
      </div>
    );
  }

  const canAssign = installation.status === "pending";
  const canSchedule = ["pending", "scheduled"].includes(installation.status);
  const canStart = installation.status === "scheduled";
  const canComplete = installation.status === "in_progress";

  return (
    <div className="space-y-6">
      <Link
        to="/admin/installations"
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-[#C31C2A]"
      >
        <ArrowLeft size={16} />
        Back to installations
      </Link>

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Installation #{installation.id}
            </h1>

            <StatusBadge>{installation.status}</StatusBadge>
          </div>

          <p className="mt-1 text-sm text-gray-500">
            Order {installation.order_number}
            {installation.delivery_number &&
              ` · ${installation.delivery_number}`}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {canStart && (
            <Button
              onClick={() => void handleStart()}
              loading={actionLoading}
            >
              <Play size={17} />
              Start installation
            </Button>
          )}

          {canComplete && (
            <Button
              onClick={() => void handleComplete()}
              loading={actionLoading}
            >
              <CheckCircle size={17} />
              Complete installation
            </Button>
          )}
        </div>
      </div>

      {actionError && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {actionError}
        </div>
      )}

      {successMessage && (
        <div className="rounded-lg bg-green-50 p-4 text-sm text-green-700 dark:bg-green-950 dark:text-green-300">
          {successMessage}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Installation location
          </h2>

          <div className="mt-4 space-y-1 text-sm text-gray-600 dark:text-gray-300">
            <p>{installation.address_line || "Address not provided"}</p>
            <p>
              {[
                installation.city,
                installation.district,
                installation.province,
              ]
                .filter(Boolean)
                .join(", ")}
            </p>
            <p>{installation.country}</p>
          </div>
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Installation information
          </h2>

          <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">Assigned installer</p>
              <p className="mt-1 font-medium text-gray-900 dark:text-white">
                {installation.assigned_to_name || "Not assigned"}
              </p>
            </div>

            <div>
              <p className="text-gray-500">Scheduled date</p>
              <p className="mt-1 font-medium text-gray-900 dark:text-white">
                {formatDate(installation.scheduled_at)}
              </p>
            </div>

            <div>
              <p className="text-gray-500">Machines assigned</p>
              <p className="mt-1 font-medium text-gray-900 dark:text-white">
                {installation.items.length}
              </p>
            </div>

            <div>
              <p className="text-gray-500">Completed at</p>
              <p className="mt-1 font-medium text-gray-900 dark:text-white">
                {formatDate(installation.completed_at)}
              </p>
            </div>
          </div>
        </section>
      </div>

      {canAssign && (
        <section className="space-y-4 rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Assign delivered machines
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Select delivered machines belonging to this order. A machine can only be assigned to one installation.
            </p>
          </div>

          {itemsLoading ? (
            <p className="text-sm text-gray-500">Loading delivered machines...</p>
          ) : availableItems.length === 0 ? (
            <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-500 dark:bg-gray-800">
              No unassigned delivered machines are available for this installation.
            </p>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
              <table className="w-full min-w-[550px] text-left text-sm">
                <thead className="bg-gray-50 text-gray-500 dark:bg-gray-800">
                  <tr>
                    <th className="px-4 py-3">Select</th>
                    <th className="px-4 py-3">Serial number</th>
                    <th className="px-4 py-3">Model ID</th>
                    <th className="px-4 py-3">Delivery</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {availableItems.map((item) => (
                    <tr key={item.reservation_id}>
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selectedReservations.includes(item.reservation_id)}
                          onChange={() => toggleReservation(item.reservation_id)}
                          className="h-4 w-4 accent-[#C31C2A]"
                        />
                      </td>

                      <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                        {item.serial_number}
                      </td>

                      <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                        {item.machine_model_id}
                      </td>

                      <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                        {item.delivery_number}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex justify-end">
            <Button
              onClick={() => void handleAssignItems()}
              loading={actionLoading}
              disabled={selectedReservations.length === 0 || itemsLoading}
            >
              Assign selected machines ({selectedReservations.length})
            </Button>
          </div>
        </section>
      )}

      <section className="space-y-4 rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Assigned machines
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Machines already assigned to this installation.
          </p>
        </div>

        {installation.items.length === 0 ? (
          <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-500 dark:bg-gray-800">
            No machines assigned yet.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
            <table className="w-full min-w-[500px] text-left text-sm">
              <thead className="bg-gray-50 text-gray-500 dark:bg-gray-800">
                <tr>
                  <th className="px-4 py-3">Serial number</th>
                  <th className="px-4 py-3">Machine model ID</th>
                  <th className="px-4 py-3">Delivery ID</th>
                  <th className="px-4 py-3">Delivered at</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {installation.items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                      {item.serial_number}
                    </td>

                    <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                      {item.machine_model_id}
                    </td>

                    <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                      {item.delivery_id}
                    </td>

                    <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                      {formatDate(item.delivered_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {canSchedule && (
        <section className="space-y-4 rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white">
              <CalendarClock size={19} />
              Schedule installation
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Choose when the technician should visit the customer.
            </p>
          </div>

          <div className="max-w-md">
            <Input
              label="Installation date and time"
              type="datetime-local"
              value={scheduledAt}
              onChange={(event) => setScheduledAt(event.target.value)}
            />
          </div>

          <div className="flex justify-end">
            <Button
              variant="secondary"
              onClick={() => void handleSchedule()}
              loading={actionLoading}
              disabled={!scheduledAt}
            >
              <Save size={17} />
              Save schedule
            </Button>
          </div>
        </section>
      )}

      {installation.notes && (
        <section className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900">
          <h2 className="font-semibold text-gray-900 dark:text-white">
            Installation notes
          </h2>

          <p className="mt-2 whitespace-pre-wrap text-sm text-gray-600 dark:text-gray-300">
            {installation.notes}
          </p>
        </section>
      )}
    </div>
  );
}
