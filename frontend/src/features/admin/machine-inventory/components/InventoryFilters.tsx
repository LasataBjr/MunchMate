
import type { InventoryStatus } from "../types/inventory.types";

export type InventoryStatusFilter = "all" | InventoryStatus;

interface Props {
  search: string;
  status: InventoryStatusFilter;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: InventoryStatusFilter) => void;
}

export default function InventoryFilters({
  search,
  status,
  onSearchChange,
  onStatusChange,
}: Props) {
  return (
    <div className="grid gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:grid-cols-2 dark:border-gray-700 dark:bg-gray-900">
      <input
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="Search serial number or machine model..."
        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-[#C31C2A] dark:border-gray-700 dark:bg-gray-800 dark:text-white"
      />

      <select
        value={status}
        onChange={(e) =>
          onStatusChange(e.target.value as InventoryStatusFilter)
        }
        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-[#C31C2A] dark:border-gray-700 dark:bg-gray-800 dark:text-white"
      >
        <option value="all">All statuses</option>
        <option value="available">Available</option>
        <option value="reserved">Reserved</option>
        <option value="dispatched">Dispatched</option>
        <option value="maintenance">Maintenance</option>
        <option value="returned">Returned</option>
      </select>
    </div>
  );
}
