
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Truck } from "lucide-react";

import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";

import {
  getAdminDeliveryById,
  dispatchDelivery,
  updateDeliverySchedule,
} from "../../../services/api/deliveries.api";

import type { AdminDeliveryDetails } from "./types/delivery.types";

import DeliveryStatusBadge from "../../../components/ui/StatusBadge";
import AvailableReservations from "./components/AvailableReservations";
import DeliveryItemsTable from "./components/DeliveryItemsTable";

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

export default function AdminDeliveryDetailsPage() {
  const { id } = useParams<{ id: string }>();

  const [delivery, setDelivery] = useState<AdminDeliveryDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const [scheduledAt, setScheduledAt] = useState("");
  const [trackingReference, setTrackingReference] = useState("");
  const [notes, setNotes] = useState("");

  const loadDelivery = useCallback(async () => {
    if (!id) return;

    try {
      setLoading(true);
      setError("");

      const response = await getAdminDeliveryById(Number(id));
      setDelivery(response.data);

      setScheduledAt(
        response.data.scheduled_at
          ? response.data.scheduled_at.slice(0, 16).replace(" ", "T")
          : ""
      );
      setTrackingReference(response.data.tracking_reference ?? "");
      setNotes(response.data.notes ?? "");
    } catch {
      setError("Unable to load delivery details.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadDelivery();
  }, [loadDelivery]);

  async function handleDispatch() {
    if (!delivery) return;

    const confirmed = window.confirm(
      "Dispatch this delivery? The assigned machines will be marked as dispatched in inventory."
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);
      setActionError("");

      await dispatchDelivery(delivery.id);
      await loadDelivery();
    } catch {
      setActionError("Unable to dispatch delivery. Check that machines are assigned and still reserved.");
    } finally {
      setActionLoading(false);
    }
  }

  async function handleScheduleUpdate() {
    if (!delivery || !scheduledAt) {
      setActionError("Please select a schedule date and time.");
      return;
    }

    try {
      setActionLoading(true);
      setActionError("");

      await updateDeliverySchedule(delivery.id, {
        scheduled_at: new Date(scheduledAt).toISOString(),
        ...(trackingReference.trim() && {
          tracking_reference: trackingReference.trim(),
        }),
        ...(notes.trim() && { notes: notes.trim() }),
      });

      await loadDelivery();
    } catch {
      setActionError("Unable to update delivery schedule.");
    } finally {
      setActionLoading(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-gray-500">Loading delivery...</p>;
  }

  if (error || !delivery) {
    return (
      <div className="space-y-4">
        <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {error || "Delivery not found."}
        </p>
        <Link to="/admin/deliveries" className="text-sm text-[#C31C2A] hover:underline">
          Back to deliveries
        </Link>
      </div>
    );
  }

  const canAssign = ["pending", "scheduled"].includes(delivery.status);
  const canDispatch =
    canAssign &&
    delivery.items.length > 0 &&
    delivery.items.every((item) => item.status === "pending");

  const canEditSchedule = canAssign;

  return (
    <div className="space-y-6">
      <Link
        to="/admin/deliveries"
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-[#C31C2A]"
      >
        <ArrowLeft size={16} />
        Back to deliveries
      </Link>

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              {delivery.delivery_number}
            </h1>
            <DeliveryStatusBadge>{delivery.status}</DeliveryStatusBadge>
          </div>

          <p className="mt-1 text-sm text-gray-500">
            Order {delivery.order_number}
          </p>
        </div>

        {canDispatch && (
          <Button
            onClick={() => void handleDispatch()}
            loading={actionLoading}
          >
            <Truck size={17} />
            Dispatch delivery
          </Button>
        )}
      </div>

      {actionError && (
        <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {actionError}
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Delivery address
          </h2>

          <div className="mt-4 space-y-1 text-sm text-gray-600 dark:text-gray-300">
            <p>{delivery.address_line}</p>
            <p>
              {[delivery.city, delivery.district, delivery.province]
                .filter(Boolean)
                .join(", ")}
            </p>
            <p>{delivery.country}</p>
          </div>
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Shipment progress
          </h2>

          <div className="mt-4 grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500">Total machines</p>
              <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
                {delivery.items.length}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Delivered</p>
              <p className="mt-1 text-2xl font-bold text-green-600">
                {delivery.items.filter((item) => item.status === "delivered").length}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Tracking reference</p>
              <p className="mt-1 font-medium text-gray-900 dark:text-white">
                {delivery.tracking_reference || "Not provided"}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Scheduled</p>
              <p className="mt-1 font-medium text-gray-900 dark:text-white">
                {formatDate(delivery.scheduled_at)}
              </p>
            </div>
          </div>
        </section>
      </div>

      {canEditSchedule && (
        <section className="space-y-4 rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Schedule and tracking
            </h2>
            <p className="text-sm text-gray-500">
              You can update these details before dispatch.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Scheduled date and time"
              type="datetime-local"
              value={scheduledAt}
              onChange={(event) => setScheduledAt(event.target.value)}
            />

            <Input
              label="Tracking reference"
              value={trackingReference}
              onChange={(event) => setTrackingReference(event.target.value)}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Notes
            </label>
            <textarea
              rows={3}
              maxLength={1000}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-[#C31C2A] dark:border-gray-700 dark:bg-gray-950 dark:text-white"
            />
          </div>

          <div className="flex justify-end">
            <Button
              variant="secondary"
              onClick={() => void handleScheduleUpdate()}
              loading={actionLoading}
              disabled={!scheduledAt}
            >
              Save schedule
            </Button>
          </div>
        </section>
      )}

      {canAssign && (
        <AvailableReservations
          deliveryId={delivery.id}
          orderId={delivery.order_id}
          onAssigned={() => void loadDelivery()}
        />
      )}

      <DeliveryItemsTable
        items={delivery.items}
        deliveryStatus={delivery.status}
        onUpdated={() => void loadDelivery()}
      />

      {delivery.notes && (
        <section className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900">
          <h2 className="font-semibold text-gray-900 dark:text-white">
            Delivery notes
          </h2>
          <p className="mt-2 whitespace-pre-wrap text-sm text-gray-600 dark:text-gray-300">
            {delivery.notes}
          </p>
        </section>
      )}
    </div>
  );
}
