
import type { QuotationStatus } from "../types/quotation.types";

const styles: Record<QuotationStatus, string> = {
  draft: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  sent: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  accepted: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
  rejected: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
  expired: "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300",
  superseded: "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
};

export default function QuotationStatusBadge({
  status,
}: {
  status: QuotationStatus;
}) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${styles[status]}`}
    >
      {status}
    </span>
  );
}
