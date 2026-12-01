
import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";

import Button from "../../../../components/ui/Button";
import Input from "../../../../components/ui/Input";
import Select from "../../../../components/ui/Select";

import { createDelivery } from "../../../../services/api/deliveries.api";
import { getAdminOrders } from "../../../../services/api/orders.api";

import type { AdminOrder } from "../../orders/types/order.types";
import type { CreateDeliveryPayload } from "../types/delivery.types";

interface Props {
  onCreated: (deliveryId: number) => void;
}

export default function DeliveryForm({ onCreated }: Props) {
  const navigate = useNavigate();

  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [orderId, setOrderId] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [city, setCity] = useState("");
  const [district, setDistrict] = useState("");
  const [province, setProvince] = useState("");
  const [country, setCountry] = useState("Nepal");
  const [trackingReference, setTrackingReference] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [notes, setNotes] = useState("");
  
  useEffect(() => {
    async function loadOrders() {
        try {
        const response = await getAdminOrders();
        setOrders(response.orders);
        } catch {
        setError("Unable to load orders.");
        } finally {
        setLoadingOrders(false);
        }
    }

    void loadOrders();
  }, []);

  useState(() => {
    void getAdminOrders()
      .then((response) => {
        setOrders(response.orders);
      })
      .catch(() => {
        setError("Unable to load orders.");
      })
      .finally(() => {
        setLoadingOrders(false);
      });
  });

  const eligibleOrders = orders.filter(
    (order) =>
      order.payment_status === "paid" &&
      ["confirmed", "processing"].includes(order.status)
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!orderId) {
      setError("Please select an order.");
      return;
    }

    const payload: CreateDeliveryPayload = {
      order_id: Number(orderId),
      address_line: addressLine.trim(),
      city: city.trim(),
      country: country.trim(),
      ...(district.trim() && { district: district.trim() }),
      ...(province.trim() && { province: province.trim() }),
      ...(trackingReference.trim() && {
        tracking_reference: trackingReference.trim(),
      }),
      ...(scheduledAt && {
        scheduled_at: new Date(scheduledAt).toISOString(),
      }),
      ...(notes.trim() && { notes: notes.trim() }),
    };

    try {
      setSubmitting(true);
      setError("");

      const response = await createDelivery(payload);
      onCreated(response.deliveryId);
      navigate(`/admin/deliveries/${response.deliveryId}`);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to create delivery.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loadingOrders) {
    return <p className="text-sm text-gray-500">Loading eligible orders...</p>;
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-900"
    >
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Order
          </h2>
          <p className="text-sm text-gray-500">
            Only paid orders with confirmed or processing status can be delivered.
          </p>
        </div>

        <Select
          label="Select order"
          required
          value={orderId}
          onChange={(event) => setOrderId(event.target.value)}
          placeholder="Choose an eligible order"
          options={eligibleOrders.map((order) => ({
            value: String(order.id),
            label: `${order.order_number} — ${order.company_name || order.customer_name}`,
          }))}
        />

        {eligibleOrders.length === 0 && (
          <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-200">
            There are currently no paid orders eligible for delivery.
          </p>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          Delivery address
        </h2>

        <Input
          label="Address"
          required
          value={addressLine}
          onChange={(event) => setAddressLine(event.target.value)}
          placeholder="Street, building, area..."
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="City"
            required
            value={city}
            onChange={(event) => setCity(event.target.value)}
          />

          <Input
            label="District"
            value={district}
            onChange={(event) => setDistrict(event.target.value)}
          />

          <Input
            label="Province"
            value={province}
            onChange={(event) => setProvince(event.target.value)}
          />

          <Input
            label="Country"
            required
            value={country}
            onChange={(event) => setCountry(event.target.value)}
          />
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          Shipment information
        </h2>

        <Input
          label="Tracking reference"
          value={trackingReference}
          onChange={(event) => setTrackingReference(event.target.value)}
          placeholder="Optional tracking number"
        />

        <Input
          label="Scheduled date and time"
          type="datetime-local"
          value={scheduledAt}
          onChange={(event) => setScheduledAt(event.target.value)}
        />

        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Notes
          </label>
          <textarea
            rows={4}
            maxLength={1000}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Optional delivery instructions..."
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-[#C31C2A] dark:border-gray-700 dark:bg-gray-950 dark:text-white"
          />
        </div>
      </section>

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="flex flex-wrap justify-end gap-3">
        <Button
          type="button"
          variant="secondary"
          onClick={() => navigate("/admin/deliveries")}
        >
          Cancel
        </Button>

        <Button
          type="submit"
          loading={submitting}
          disabled={eligibleOrders.length === 0}
        >
          Create delivery
        </Button>
      </div>
    </form>
  );
}
