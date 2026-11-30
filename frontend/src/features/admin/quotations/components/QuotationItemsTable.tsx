
import type { AdminQuotationItem } from "../types/quotation.types";

function formatNpr(paisa: number) {
  return `NPR ${(paisa / 100).toLocaleString("en-NP", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

interface Props {
  items: AdminQuotationItem[];
}

export default function QuotationItemsTable({ items }: Props) {
  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
      <table className="w-full text-left text-sm">
        <thead className="bg-gray-50 text-gray-600 dark:bg-gray-800 dark:text-gray-300">
          <tr>
            <th className="px-4 py-3">Machine</th>
            <th className="px-4 py-3">Description</th>
            <th className="px-4 py-3 text-right">Qty</th>
            <th className="px-4 py-3 text-right">Unit price</th>
            <th className="px-4 py-3 text-right">Line total</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
          {items.map((item) => (
            <tr key={item.id}>
              <td className="px-4 py-3">
                <p className="font-medium text-gray-900 dark:text-white">
                  {item.current_machine_name ?? "Machine"}
                </p>
                <p className="text-xs text-gray-500">{item.model_number}</p>
              </td>
              <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                {item.description}
              </td>
              <td className="px-4 py-3 text-right">{item.quantity}</td>
              <td className="px-4 py-3 text-right">
                {formatNpr(item.unit_price_paisa)}
              </td>
              <td className="px-4 py-3 text-right font-medium">
                {formatNpr(item.line_total_paisa)}
              </td>
            </tr>
          ))}
          {items.length === 0 && (
            <tr>
              <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                No quotation items found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
