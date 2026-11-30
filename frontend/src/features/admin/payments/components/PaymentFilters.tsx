
import { Search } from "lucide-react";

import type { AdminPaymentStatus } from "../types/payment.types";

interface Props {
  search: string;
  status: string;
  provider: string;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onProviderChange: (value: string) => void;
}

export default function PaymentFilters({
  search,
  status,
  provider,
  onSearchChange,
  onStatusChange,
  onProviderChange,
}: Props) {
  return (
    <div className="grid gap-3 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900 md:grid-cols-3">
      <div className="relative">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />

        <input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search payment, order, customer..."
          className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-3 text-sm text-gray-900 outline-none focus:border-[#C31C2A] dark:border-gray-700 dark:bg-gray-950 dark:text-white"
        />
      </div>

      <select
        value={status}
        onChange={(event) => onStatusChange(event.target.value)}
        className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-[#C31C2A] dark:border-gray-700 dark:bg-gray-950 dark:text-white"
      >
        <option value="all">All payment statuses</option>
        <option value="pending">Pending</option>
        <option value="successful">Successful</option>
        <option value="failed">Failed</option>
        <option value="expired">Expired</option>
      </select>

      <select
        value={provider}
        onChange={(event) => onProviderChange(event.target.value)}
        className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-[#C31C2A] dark:border-gray-700 dark:bg-gray-950 dark:text-white"
      >
        <option value="all">All providers</option>
        <option value="fonepay">Fonepay</option>
        <option value="development_simulator">
          Development simulator
        </option>
      </select>
    </div>
  );
}
