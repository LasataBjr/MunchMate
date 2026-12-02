
import { api } from "../../lib/api";

import type {
  WarehouseResponse,
  WarehousePayload,
  WarehouseMutationResponse,
  InventoryResponse,
  InventorySummaryResponse,
  AddInventoryMachinePayload,
  AddInventoryMachineResponse,
} from "../../features/admin/machine-inventory/types/inventory.types";

export async function getWarehouses() {
  const response = await api.get<WarehouseResponse>(
    "/inventory/warehouse"
  );

  return response.data;
}

export async function createWarehouse(input: WarehousePayload) {
  const response = await api.post<WarehouseMutationResponse>(
    "/inventory/warehouse",
    input
  );

  return response.data;
}

export async function getInventory() {
  const response = await api.get<InventoryResponse>("/inventory");

  return response.data;
}

export async function getInventorySummary() {
  const response = await api.get<InventorySummaryResponse>(
    "/inventory/summary"
  );

  return response.data;
}

export async function addInventoryMachine(
  input: AddInventoryMachinePayload
) {
  const response = await api.post<AddInventoryMachineResponse>(
    "/inventory/machines",
    input
  );

  return response.data;
}
