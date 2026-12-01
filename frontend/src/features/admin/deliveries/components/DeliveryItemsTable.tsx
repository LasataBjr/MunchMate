
import { useState } from "react";

import Button from "../../../../components/ui/Button";

import { markDeliveryItemDelivered } from "../../../../services/api/deliveries.api";

import type { AdminDeliveryItem } from "../types/delivery.types";
import DeliveryStatusBadge from "../../../../components/ui/StatusBadge";

interface Props {
  items: AdminDeliveryItem[];
  deliveryStatus: string;
  onUpdated: () => void;
}

export default function DeliveryItemsTable({
  items,
  deliveryStatus,
  onUpdated,
}: Props) {
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [error, setError] = useState("");

  async function handleDelivered(itemId: number) {
    const confirmed = window.confirm(
      "Confirm that this machine has been delivered to the customer?"
    );

    if (!confirmed) return;

    try {
      setUpdatingId(itemId);
      setError("");

      await markDeliveryItemDelivered(itemId);
      onUpdated();
    } catch {
      setError("Unable to update delivery item. Please refresh and try again.");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
        Machines in this delivery
      </h2>

      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {error}
        </p>
      )}

      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-600 dark:bg-gray-800 dark:text-gray-300">
            <tr>
              <th className="px-4 py-3">Serial number</th>
              <th className="px-4 py-3">Machine</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {items.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                  No machines have been assigned to this delivery yet.
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-4 font-medium text-gray-900 dark:text-white">
                    {item.serial_number}
                  </td>

                  <td className="px-4 py-4 text-gray-700 dark:text-gray-300">
                    {item.machine_model_name || `Machine #${item.machine_model_id}`}
                  </td>

                  <td className="px-4 py-4">
                    <DeliveryStatusBadge>{item.status}</DeliveryStatusBadge>
                  </td>

                  <td className="px-4 py-4 text-right">
                    {item.status === "dispatched" &&
                    ["dispatched", "partially_delivered"].includes(deliveryStatus) ? (
                      <Button
                        size="sm"
                        onClick={() => void handleDelivered(item.id)}
                        loading={updatingId === item.id}
                      >
                        Mark delivered
                      </Button>
                    ) : item.status === "delivered" ? (
                      <span className="text-xs font-medium text-green-600">
                        Delivered
                      </span>
                    ) : (
                      <span className="text-xs text-gray-400">
                        Awaiting dispatch
                      </span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
