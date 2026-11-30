
import { useState } from "react";
import { Building2 } from "lucide-react";

import {
  createWarehouse,
} from "../../../../services/api/inventory.api";

import type { Warehouse } from "../types/inventory.types";

interface Props {
  warehouse: Warehouse | null;
  onCreated: (warehouse: Warehouse) => void;
}

export default function WarehouseSection({
  warehouse,
  onCreated,
}: Props) {
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      const response = await createWarehouse({
        name: name.trim(),
        address: address.trim(),
      });

      onCreated(response.warehouse);
      setName("");
      setAddress("");
    } catch {
      setError("Unable to create warehouse. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900">
      <div className="mb-4 flex items-center gap-2">
        <Building2 size={20} className="text-[#C31C2A]" />
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          Warehouse
        </h2>
      </div>

      {warehouse ? (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="font-semibold text-gray-900 dark:text-white">
              {warehouse.name}
            </h3>

            <span
              className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                warehouse.is_active
                  ? "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300"
                  : "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
              }`}
            >
              {warehouse.is_active ? "Active" : "Inactive"}
            </span>
          </div>

          <p className="text-sm text-gray-500 dark:text-gray-400">
            {warehouse.address}
          </p>

          {!warehouse.is_active && (
            <p className="text-sm text-amber-700 dark:text-amber-300">
              This warehouse is inactive. The current backend does not
              provide a warehouse activation endpoint, so new machines
              cannot be registered until it is activated.
            </p>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            No warehouse has been created yet. Create one before
            registering physical machines.
          </p>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Warehouse name
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                minLength={2}
                maxLength={150}
                placeholder="Main Warehouse"
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-[#C31C2A] dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Address
              </label>
              <input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
                minLength={5}
                maxLength={500}
                placeholder="Warehouse address"
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-[#C31C2A] dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-[#C31C2A] px-4 py-2 text-sm font-medium text-white hover:bg-[#A31C28] disabled:opacity-60"
          >
            {loading ? "Creating..." : "Create warehouse"}
          </button>
        </form>
      )}
    </section>
  );
}
