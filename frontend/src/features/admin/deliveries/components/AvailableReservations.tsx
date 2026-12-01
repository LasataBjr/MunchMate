
import { useEffect, useState } from "react";

import Button from "../../../../components/ui/Button";

import {
  getAvailableDeliveryReservations,
  assignDeliveryItems,
} from "../../../../services/api/deliveries.api";

import type {
  AvailableDeliveryReservation,
} from "../types/delivery.types";

interface Props {
  deliveryId: number;
  orderId: number;
  onAssigned: () => void;
}

export default function AvailableReservations({
  deliveryId,
  orderId,
  onAssigned,
}: Props) {
  const [reservations, setReservations] = useState<
    AvailableDeliveryReservation[]
  >([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadReservations() {
      try {
        setLoading(true);
        setError("");

        const response = await getAvailableDeliveryReservations(orderId);
        setReservations(response.reservations);
        setSelected([]);
      } catch {
        setError("Unable to load available reserved machines.");
      } finally {
        setLoading(false);
      }
    }

    void loadReservations();
  }, [orderId]);

  function toggleReservation(id: number) {
    setSelected((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  async function handleAssign() {
    if (selected.length === 0) return;

    try {
      setSubmitting(true);
      setError("");

      await assignDeliveryItems(deliveryId, {
        reservation_ids: selected,
      });

      setSelected([]);
      onAssigned();
    } catch {
      setError("Unable to assign the selected machines. Please refresh and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-gray-500">Loading reserved machines...</p>;
  }

  return (
    <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900">
      <div>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          Available reserved machines
        </h2>
        <p className="text-sm text-gray-500">
          Select the machines that belong in this shipment.
        </p>
      </div>

      {reservations.length === 0 ? (
        <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-500 dark:bg-gray-800">
          No unassigned reserved machines are available for this order.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600 dark:bg-gray-800 dark:text-gray-300">
              <tr>
                <th className="w-12 px-3 py-3">Select</th>
                <th className="px-3 py-3">Serial number</th>
                <th className="px-3 py-3">Machine</th>
                <th className="px-3 py-3">Warehouse</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {reservations.map((reservation) => (
                <tr key={reservation.reservation_id}>
                  <td className="px-3 py-3">
                    <input
                      type="checkbox"
                      checked={selected.includes(reservation.reservation_id)}
                      onChange={() => toggleReservation(reservation.reservation_id)}
                      aria-label={`Select ${reservation.serial_number}`}
                      className="h-4 w-4 accent-[#C31C2A]"
                    />
                  </td>

                  <td className="px-3 py-3 font-medium text-gray-900 dark:text-white">
                    {reservation.serial_number}
                  </td>

                  <td className="px-3 py-3 text-gray-700 dark:text-gray-300">
                    {reservation.machine_model_name}
                  </td>

                  <td className="px-3 py-3 text-gray-700 dark:text-gray-300">
                    {reservation.warehouse_name}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {error}
        </p>
      )}

      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-gray-500">
          {selected.length} machine(s) selected
        </p>

        <Button
          onClick={handleAssign}
          loading={submitting}
          disabled={selected.length === 0}
        >
          Assign selected machines
        </Button>
      </div>
    </div>
  );
}
