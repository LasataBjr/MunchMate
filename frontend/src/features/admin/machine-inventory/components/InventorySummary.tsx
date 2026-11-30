
import type { InventorySummaryItem } from "../types/inventory.types";

interface Props {
  summary: InventorySummaryItem[];
}

export default function InventorySummary({ summary }: Props) {
  const totals = summary.reduce(
    (result, item) => ({
      total: result.total + item.total_quantity,
      available: result.available + item.available_quantity,
      reserved: result.reserved + item.reserved_quantity,
      dispatched: result.dispatched + item.dispatched_quantity,
      maintenance: result.maintenance + item.maintenance_quantity,
      returned: result.returned + item.returned_quantity,
    }),
    {
      total: 0,
      available: 0,
      reserved: 0,
      dispatched: 0,
      maintenance: 0,
      returned: 0,
    }
  );

  const cards = [
    { label: "Total machines", value: totals.total },
    { label: "Available", value: totals.available },
    { label: "Reserved", value: totals.reserved },
    { label: "Dispatched", value: totals.dispatched },
    { label: "Maintenance", value: totals.maintenance },
    { label: "Returned", value: totals.returned },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900"
        >
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {card.label}
          </p>

          <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
            {card.value}
          </p>
        </div>
      ))}
    </div>
  );
}
