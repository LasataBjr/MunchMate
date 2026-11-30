
import type { InventoryMachine } from "../types/inventory.types";

interface Props {
  inventory: InventoryMachine[];
  loading: boolean;
}

function formatDate(date: string | null) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-NP", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function StatusBadge({ status }: { status: InventoryMachine["status"] }) {
  const styles: Record<InventoryMachine["status"], string> = {
    available:
      "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
    reserved:
      "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
    dispatched:
      "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
    maintenance:
      "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
    returned:
      "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ${styles[status]}`}
    >
      {status}
    </span>
  );
}

export default function InventoryTable({ inventory, loading }: Props) {
  if (loading) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500 dark:border-gray-700 dark:bg-gray-900">
        Loading inventory...
      </div>
    );
  }

  if (inventory.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-10 text-center dark:border-gray-700 dark:bg-gray-900">
        <h3 className="font-semibold text-gray-900 dark:text-white">
          No inventory found
        </h3>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Register a machine or change your search filters.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-800 dark:text-gray-400">
            <tr>
              <th className="px-5 py-3">Serial number</th>
              <th className="px-5 py-3">Machine model</th>
              <th className="px-5 py-3">Warehouse</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Purchase date</th>
              <th className="px-5 py-3">Registered</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {inventory.map((machine) => (
              <tr
                key={machine.id}
                className="hover:bg-gray-50 dark:hover:bg-gray-800/60"
              >
                <td className="whitespace-nowrap px-5 py-4 font-medium text-gray-900 dark:text-white">
                  {machine.serial_number}
                </td>

                <td className="px-5 py-4 text-gray-700 dark:text-gray-300">
                  {machine.machine_model_name}
                </td>

                <td className="px-5 py-4 text-gray-700 dark:text-gray-300">
                  {machine.warehouse_name}
                </td>

                <td className="px-5 py-4">
                  <StatusBadge status={machine.status} />
                </td>

                <td className="whitespace-nowrap px-5 py-4 text-gray-500 dark:text-gray-400">
                  {formatDate(machine.purchase_date)}
                </td>

                <td className="whitespace-nowrap px-5 py-4 text-gray-500 dark:text-gray-400">
                  {formatDate(machine.created_at)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
