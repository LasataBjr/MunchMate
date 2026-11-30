
import { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";

import {
  getWarehouse,
  getInventory,
  getInventorySummary,
} from "../../../services/api/inventory.api";

import { getAdminMachines } from "../../../services/api/machines.api";

import type { AdminMachine } from "../../public/machine-catalog/types/machine.types";

import type {
  Warehouse,
  InventoryMachine,
  InventorySummaryItem,
} from "./types/inventory.types";

import InventorySummary from "./components/InventorySummary";
import InventoryFilters, {
  type InventoryStatusFilter,
} from "./components/InventoryFilters";
import AddInventoryMachineForm from "./components/AddInventoryMachineForm";
import InventoryTable from "./components/InventoryTable";
import WarehouseSection from "./components/WarehouseSection";


export default function AdminInventoryPage() {
  const [warehouse, setWarehouse] = useState<Warehouse | null>(null);
  const [inventory, setInventory] = useState<InventoryMachine[]>([]);
  const [summary, setSummary] = useState<InventorySummaryItem[]>([]);
  const [machines, setMachines] = useState<AdminMachine[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<InventoryStatusFilter>("all");

  const loadInventoryData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [
        warehouseResponse,
        inventoryResponse,
        summaryResponse,
        machinesResponse,
      ] = await Promise.all([
        getWarehouse(),
        getInventory(),
        getInventorySummary(),
        getAdminMachines(),
      ]);

      setWarehouse(warehouseResponse.warehouse);
      setInventory(inventoryResponse.inventory);
      setSummary(summaryResponse.summary);
      setMachines(machinesResponse.machines);
    } catch {
      setError("Unable to load inventory data. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadInventoryData();
  }, [loadInventoryData]);

  const filteredInventory = useMemo(() => {
    const term = search.toLowerCase().trim();

    return inventory.filter((machine) => {
      const matchesSearch =
        !term ||
        machine.serial_number.toLowerCase().includes(term) ||
        machine.machine_model_name.toLowerCase().includes(term) ||
        machine.warehouse_name.toLowerCase().includes(term);

      const matchesStatus =
        status === "all" || machine.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [inventory, search, status]);

  function handleMachineAdded() {
    // Refresh inventory and summary because registering a machine changes stock counts.
    void loadInventoryData();
  }

  function handleWarehouseCreated(createdWarehouse: Warehouse) {
    setWarehouse(createdWarehouse);
  }

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Inventory
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage physical machines and monitor warehouse stock.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadInventoryData()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-60 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => void loadInventoryData()}
              className="font-semibold underline"
            >
              Try again
            </button>
          </div>
        </div>
      )}

      {/* Summary */}
      {loading && inventory.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-6 text-sm text-gray-500 dark:border-gray-700 dark:bg-gray-900">
          Loading inventory summary...
        </div>
      ) : (
        <InventorySummary summary={summary} />
      )}

      {/* Warehouse */}
      <WarehouseSection
        warehouse={warehouse}
        onCreated={handleWarehouseCreated}
      />

      {/* Register physical machine */}
      {warehouse?.is_active === 1 && (
        <AddInventoryMachineForm
          machines={machines}
          onAdded={handleMachineAdded}
        />
      )}

      {/* Filters */}
      <InventoryFilters
        search={search}
        status={status}
        onSearchChange={setSearch}
        onStatusChange={setStatus}
      />

      {/* Inventory table */}
      <InventoryTable
        inventory={filteredInventory}
        loading={loading}
      />

      {!loading && !error && (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Showing {filteredInventory.length} of {inventory.length} machines.
        </p>
      )}
    </div>
  );
}
