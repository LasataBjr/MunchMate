import { Search } from "lucide-react";

interface Props {
  search: string;
  status: string;
  paymentStatus: string;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onPaymentStatusChange: (value: string) => void;
}

export default function OrderFilters({
  search,
  status,
  paymentStatus,
  onSearchChange,
  onStatusChange,
  onPaymentStatusChange,
}: Props) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <div className="relative">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />

        <input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search order or customer..."
          className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-3 dark:border-gray-700 dark:bg-gray-900"
        />
      </div>

      <select
        value={status}
        onChange={(event) => onStatusChange(event.target.value)}
        className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 dark:border-gray-700 dark:bg-gray-900"
      >
        <option value="all">All order statuses</option>
        <option value="confirmed">Confirmed</option>
        <option value="processing">Processing</option>
        <option value="completed">Completed</option>
        <option value="cancelled">Cancelled</option>
      </select>

      <select
        value={paymentStatus}
        onChange={(event) => onPaymentStatusChange(event.target.value)}
        className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 dark:border-gray-700 dark:bg-gray-900"
      >
        <option value="all">All payment statuses</option>
        <option value="unpaid">Unpaid</option>
        <option value="pending">Pending</option>
        <option value="paid">Paid</option>
        <option value="partially_refunded">Partially refunded</option>
        <option value="refunded">Refunded</option>
      </select>
    </div>
  );
}