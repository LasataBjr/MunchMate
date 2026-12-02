
export type InventoryStatus =
  | "available"
  | "reserved"
  | "dispatched"
  | "maintenance"
  | "returned";

export interface Warehouse {
  id: number;
  name: string;
  address: string;
  is_active: number;
  created_at: string;
}

export interface WarehouseResponse {
  success: boolean;
  count: number;
  warehouses: Warehouse[];
  warehouse?: Warehouse | null;
}

export interface WarehousePayload {
  name: string;
  address: string;
}

export interface WarehouseMutationResponse {
  success: boolean;
  message: string;
  warehouse: Warehouse;
}

export interface InventoryMachine {
  id: number;
  machine_model_id: number;
  machine_model_name: string;
  warehouse_id: number;
  warehouse_name: string;
  serial_number: string;
  status: InventoryStatus;
  purchase_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface InventoryResponse {
  success: boolean;
  count: number;
  inventory: InventoryMachine[];
}

export interface InventorySummaryItem {
  machine_model_id: number;
  machine_model_name: string;
  total_quantity: number;
  available_quantity: number;
  reserved_quantity: number;
  dispatched_quantity: number;
  maintenance_quantity: number;
  returned_quantity: number;
}

export interface InventorySummaryResponse {
  success: boolean;
  summary: InventorySummaryItem[];
}

export interface AddInventoryMachinePayload {
  machine_model_id: number;
  serial_number: string;
  purchase_date?: string;
}

export interface AddInventoryMachineResponse {
  success: boolean;
  message: string;
  machine: {
    id: number;
    machine_model_id: number;
    warehouse_id: number;
    serial_number: string;
    status: InventoryStatus;
    purchase_date: string | null;
    created_at: string;
    updated_at: string;
  };
}
