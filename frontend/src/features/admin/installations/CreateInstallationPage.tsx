
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";

import { getAdminDeliveries } from "../../../services/api/deliveries.api";
import { createInstallation } from "../../../services/api/installations.api";

import type { AdminDelivery } from "../deliveries/types/delivery.types";
import { usePageTitle } from '../../../utils/usePageTitle';

export default function CreateInstallationPage() {
  usePageTitle("Create installation");
  const navigate = useNavigate();

  const [deliveries, setDeliveries] = useState<AdminDelivery[]>([]);
  const [selectedDeliveryId, setSelectedDeliveryId] = useState("");

  const [addressLine, setAddressLine] = useState("");
  const [city, setCity] = useState("");
  const [district, setDistrict] = useState("");
  const [province, setProvince] = useState("");
  const [country, setCountry] = useState("Nepal");
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDeliveries() {
      try {
        setLoading(true);
        setError("");

        const response = await getAdminDeliveries();

        // Only fully delivered shipments can be used here.
        const eligibleDeliveries = response.data.filter(
            (delivery) =>
                delivery.status === "delivered" ||
                delivery.status === "partially_delivered"
        );

        setDeliveries(eligibleDeliveries);
      } catch {
        setError("Unable to load delivered shipments.");
      } finally {
        setLoading(false);
      }
    }

    void loadDeliveries();
  }, []);

  const selectedDelivery = useMemo(
    () =>
      deliveries.find(
        (delivery) => String(delivery.id) === selectedDeliveryId
      ) ?? null,
    [deliveries, selectedDeliveryId]
  );

  function handleDeliveryChange(value: string) {
    setSelectedDeliveryId(value);
    setError("");

    const delivery = deliveries.find(
      (item) => String(item.id) === value
    );

    if (!delivery) return;

    setAddressLine(delivery.address_line);
    setCity(delivery.city);
    setDistrict(delivery.district ?? "");
    setProvince(delivery.province ?? "");
    setCountry(delivery.country);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedDelivery) {
      setError("Please select a delivered shipment.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const response = await createInstallation({
        order_id: selectedDelivery.order_id,
        delivery_id: selectedDelivery.id,
        address_line: addressLine.trim(),
        city: city.trim(),
        district: district.trim(),
        province: province.trim(),
        country: country.trim(),
        ...(notes.trim() && { notes: notes.trim() }),
      });

      navigate(`/admin/installations/${response.installationId}`);
    } catch {
      setError(
        "Unable to create installation. Confirm that the selected delivery contains delivered machines."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        to="/admin/installations"
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-[#C31C2A]"
      >
        <ArrowLeft size={16} />
        Back to installations
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Create installation
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Create an installation record for machines that have already been delivered.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-900"
      >
        {error && (
          <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
            {error}
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Delivered shipment *
          </label>

          <select
            required
            value={selectedDeliveryId}
            onChange={(event) => handleDeliveryChange(event.target.value)}
            disabled={loading || deliveries.length === 0}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-[#C31C2A] disabled:opacity-60 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
          >
            <option value="">
              {loading
                ? "Loading delivered shipments..."
                : deliveries.length === 0
                  ? "No delivered shipments available"
                  : "Select a delivered shipment"}
            </option>

            {deliveries.map((delivery) => (
              <option key={delivery.id} value={delivery.id}>
                {delivery.delivery_number} — {delivery.order_number}
              </option>
            ))}
          </select>

          {selectedDelivery && (
            <p className="mt-2 text-sm text-gray-500">
              Order: {selectedDelivery.order_number}
            </p>
          )}

          {!loading && deliveries.length === 0 && (
            <p className="mt-2 text-sm text-amber-600">
              An installation can only be created after at least one machine has been delivered.
            </p>
          )}
        </div>

        <div className="border-t border-gray-200 pt-5 dark:border-gray-700">
          <h2 className="font-semibold text-gray-900 dark:text-white">
            Installation address
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Initially copied from the selected delivery. You can adjust it if installation requires a different location.
          </p>

          <div className="mt-4 space-y-4">
            <Input
              label="Address"
              value={addressLine}
              onChange={(event) => setAddressLine(event.target.value)}
              required
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="City"
                value={city}
                onChange={(event) => setCity(event.target.value)}
                required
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
                value={country}
                onChange={(event) => setCountry(event.target.value)}
                required
              />
            </div>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Installation notes
          </label>

          <textarea
            rows={4}
            maxLength={1000}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Special installation instructions..."
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-[#C31C2A] dark:border-gray-700 dark:bg-gray-950 dark:text-white"
          />
        </div>

        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <Link
            to="/admin/installations"
            className="rounded-lg border border-gray-300 px-4 py-2.5 text-center text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            Cancel
          </Link>

          <Button
            type="submit"
            loading={submitting}
            disabled={loading || !selectedDeliveryId}
          >
            Create installation
          </Button>
        </div>
      </form>
    </div>
  );
}
