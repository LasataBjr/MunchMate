
import { useState, type FormEvent } from "react";

import { addInventoryMachine } from "../../../../services/api/inventory.api";

import type { AdminMachine } from "../../../public/machine-catalog/types/machine.types";

interface Props {
  machines: AdminMachine[];
  onAdded: () => void;
}

export default function AddInventoryMachineForm({
  machines,
  onAdded,
}: Props) {
  const [machineModelId, setMachineModelId] = useState("");
  const [serialNumber, setSerialNumber] = useState("");
  const [purchaseDate, setPurchaseDate] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const activeMachines = machines.filter(
    (machine) => machine.is_active === 1
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!machineModelId) {
      setError("Please select a machine model.");
      return;
    }

    if (!serialNumber.trim()) {
      setError("Please enter the machine serial number.");
      return;
    }

    try {
      setSubmitting(true);

      await addInventoryMachine({
        machine_model_id: Number(machineModelId),
        serial_number: serialNumber.trim(),
        ...(purchaseDate ? { purchase_date: purchaseDate } : {}),
      });

      setSuccess("Machine registered successfully.");

      setMachineModelId("");
      setSerialNumber("");
      setPurchaseDate("");

      onAdded();
    } catch (err: unknown) {
      const message =
        typeof err === "object" &&
        err !== null &&
        "response" in err &&
        typeof err.response === "object" &&
        err.response !== null &&
        "data" in err.response &&
        typeof err.response.data === "object" &&
        err.response.data !== null &&
        "message" in err.response.data &&
        typeof err.response.data.message === "string"
          ? err.response.data.message
          : "Unable to register machine. Please try again.";

      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-900">
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          Register Inventory Machine
        </h2>

        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Add an individual machine to your warehouse inventory.
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 dark:border-green-900 dark:bg-green-950/40 dark:text-green-300">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div>
            <label
              htmlFor="machine_model_id"
              className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Machine Model *
            </label>

            <select
              id="machine_model_id"
              value={machineModelId}
              onChange={(event) => setMachineModelId(event.target.value)}
              disabled={submitting}
              required
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 disabled:opacity-60 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            >
              <option value="">Select machine model</option>

              {activeMachines.map((machine) => (
                <option key={machine.id} value={machine.id}>
                  {machine.name} ({machine.model_number})
                </option>
              ))}
            </select>

            {activeMachines.length === 0 && (
              <p className="mt-1 text-xs text-amber-600 dark:text-amber-400">
                No active machine models available.
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="serial_number"
              className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Serial Number *
            </label>

            <input
              id="serial_number"
              type="text"
              value={serialNumber}
              onChange={(event) => setSerialNumber(event.target.value)}
              placeholder="e.g. G24-VM-0001"
              maxLength={100}
              required
              disabled={submitting}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 disabled:opacity-60 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="purchase_date"
              className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Purchase Date
            </label>

            <input
              id="purchase_date"
              type="date"
              value={purchaseDate}
              onChange={(event) => setPurchaseDate(event.target.value)}
              disabled={submitting}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 disabled:opacity-60 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            disabled={submitting || activeMachines.length === 0}
            className="rounded-lg bg-[#C31C2A] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#A31C28] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Registering..." : "Register Machine"}
          </button>
        </div>
      </form>
    </div>
  );
}
