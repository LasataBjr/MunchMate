
import { Fragment, useState  } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, ChevronUp } from "lucide-react";


import type {
  AdminPayment,
  AdminPaymentStatus,
} from "../types/payment.types";

interface Props {
  payments: AdminPayment[];
  loading: boolean;
}

function formatNpr(paisa: number) {
  return `NPR ${(paisa / 100).toLocaleString("en-NP", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(value: string | null) {
  if (!value) return "—";

  return new Date(
    value.replace(" ", "T")
  ).toLocaleString("en-NP");
}

function statusStyle(status: string) {
  const styles: Record<string, string> = {
    pending:
      "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
    successful:
      "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
    failed:
      "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
    expired:
      "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  };

  return styles[status] ?? "bg-gray-100 text-gray-700";
}

function StatusBadge({ status }: { status: AdminPaymentStatus }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyle(status)}`}
    >
      {status}
    </span>
  );
}

function providerLabel(provider: string) {
  if (provider === "fonepay") return "Fonepay";
  if (provider === "development_simulator") return "Development simulator";

  return provider.replaceAll("_", " ");
}

export default function PaymentsTable({
  payments,
  loading,
}: Props) {
  const [expandedId, setExpandedId] = useState<number | null>(null);

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
      <table className="w-full text-left text-sm">
        <thead className="bg-gray-50 text-gray-600 dark:bg-gray-800 dark:text-gray-300">
          <tr>
            <th className="px-4 py-3">Payment</th>
            <th className="px-4 py-3">Customer</th>
            <th className="px-4 py-3">Order</th>
            <th className="px-4 py-3">Provider</th>
            <th className="px-4 py-3">Amount</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Initiated</th>
            <th className="px-4 py-3 text-right">Details</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
          {loading ? (
            <tr>
              <td colSpan={8} className="px-4 py-10 text-center text-gray-500">
                Loading payments...
              </td>
            </tr>
          ) : payments.length === 0 ? (
            <tr>
              <td colSpan={8} className="px-4 py-10 text-center text-gray-500">
                No payments found.
              </td>
            </tr>
          ) : (
            payments.map((payment) => {
              const expanded = expandedId === payment.id;

              return (
                <>
                  <tr key={payment.id}>
                    <td className="px-4 py-4">
                      <p className="font-semibold text-gray-900 dark:text-white">
                        #{payment.id}
                      </p>
                      <p className="text-xs text-gray-500">
                        {payment.provider_reference}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <p className="font-medium text-gray-800 dark:text-gray-200">
                        {payment.customer_name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {payment.customer_email}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <Link
                        to={`/admin/orders/${payment.order_id}`}
                        className="font-medium text-[#C31C2A] hover:underline"
                      >
                        {payment.order_number}
                      </Link>
                    </td>

                    <td className="px-4 py-4 capitalize">
                      {providerLabel(payment.provider)}
                      {payment.payment_method && (
                        <p className="text-xs text-gray-500">
                          {payment.payment_method.replaceAll("_", " ")}
                        </p>
                      )}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 font-medium text-gray-900 dark:text-white">
                      {formatNpr(payment.amount_paisa)}
                    </td>

                    <td className="px-4 py-4">
                      <StatusBadge status={payment.status} />
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-gray-600 dark:text-gray-300">
                      {formatDate(payment.initiated_at)}
                    </td>

                    <td className="px-4 py-4 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(expanded ? null : payment.id)
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
                      >
                        {expanded ? "Hide" : "View"}
                        {expanded ? (
                          <ChevronUp size={16} />
                        ) : (
                          <ChevronDown size={16} />
                        )}
                      </button>
                    </td>
                  </tr>

                  {expanded && (
                    <tr key={`${payment.id}-details`}>
                      <td
                        colSpan={8}
                        className="bg-gray-50 px-5 py-5 dark:bg-gray-950"
                      >
                        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                          <div>
                            <p className="text-xs font-semibold uppercase text-gray-500">
                              Transaction information
                            </p>
                            <div className="mt-2 space-y-2 text-sm">
                              <p>
                                <span className="text-gray-500">Provider reference: </span>
                                <span className="break-all font-medium text-gray-900 dark:text-white">
                                  {payment.provider_reference}
                                </span>
                              </p>
                              <p>
                                <span className="text-gray-500">Transaction ID: </span>
                                <span className="break-all font-medium text-gray-900 dark:text-white">
                                  {payment.provider_transaction_id ?? "Not available"}
                                </span>
                              </p>
                              <p>
                                <span className="text-gray-500">Confirmed: </span>
                                {formatDate(payment.confirmed_at)}
                              </p>
                            </div>
                          </div>

                          <div>
                            <p className="text-xs font-semibold uppercase text-gray-500">
                              Payment diagnostics
                            </p>
                            <div className="mt-2 space-y-2 text-sm">
                              <p>
                                <span className="text-gray-500">QR status: </span>
                                {payment.qr_status ?? "Not applicable"}
                              </p>
                              <p>
                                <span className="text-gray-500">QR payload available: </span>
                                {payment.has_qr_message ? "Yes" : "No"}
                              </p>
                              <p>
                                <span className="text-gray-500">QR error: </span>
                                {payment.qr_error_code ?? "None"}
                              </p>
                              <p>
                                <span className="text-gray-500">QR attempted: </span>
                                {formatDate(payment.qr_attempted_at)}
                              </p>
                              <p>
                                <span className="text-gray-500">QR created: </span>
                                {formatDate(payment.qr_created_at)}
                              </p>
                              <p>
                                <span className="text-gray-500">QR error time: </span>
                                {formatDate(payment.qr_error_at)}
                              </p>
                            </div>
                          </div>

                          <div>
                            <p className="text-xs font-semibold uppercase text-gray-500">
                              Failure information
                            </p>
                            <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">
                              {payment.failure_reason ?? "No failure recorded."}
                            </p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
