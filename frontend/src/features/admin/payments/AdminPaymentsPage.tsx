
import { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";

import { getAdminPayments } from "../../../services/api/payment.api";

import type {
  AdminPayment,
  AdminPaymentStatus,
} from "./types/payment.types";

import PaymentFilters from "./components/PaymentFilters";
// @ts-expect-error PaymentsTable is a JavaScript module without type declarations.
import PaymentsTable from "./components/PaymentsTable";

type PaymentStatusFilter = "all" | AdminPaymentStatus;
type ProviderFilter = "all" | "fonepay" | "development_simulator";

function formatNpr(paisa: number) {
  return `NPR ${(paisa / 100).toLocaleString("en-NP", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<PaymentStatusFilter>("all");
  const [provider, setProvider] = useState<ProviderFilter>("all");

  const loadPayments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAdminPayments();
      setPayments(response.payments);
    } catch {
      setError("Unable to load payments. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPayments();
  }, [loadPayments]);

  const filteredPayments = useMemo(() => {
    const term = search.toLowerCase().trim();

    return payments.filter((payment) => {
      const matchesSearch =
        !term ||
        String(payment.id).includes(term) ||
        payment.order_number.toLowerCase().includes(term) ||
        payment.customer_name.toLowerCase().includes(term) ||
        (payment.customer_email ?? "").toLowerCase().includes(term) ||
        (payment.provider_reference ?? "").toLowerCase().includes(term) ||
        (payment.provider_transaction_id ?? "").toLowerCase().includes(term);

      const matchesStatus =
        status === "all" || payment.status === status;

      const matchesProvider =
        provider === "all" || payment.provider === provider;

      return matchesSearch && matchesStatus && matchesProvider;
    });
  }, [payments, search, status, provider]);

  const totalPayments = payments.length;

  const successfulPayments = payments.filter(
    (payment) => payment.status === "successful"
  );

  const pendingPayments = payments.filter(
    (payment) => payment.status === "pending"
  );

  const unsuccessfulPayments = payments.filter(
    (payment) =>
      payment.status === "failed" || payment.status === "expired"
  );

  const successfulAmount = successfulPayments.reduce(
    (total, payment) => total + payment.amount_paisa,
    0
  );

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Payments
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Monitor customer payment attempts and transaction records.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadPayments()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total payments", value: totalPayments },
          { label: "Successful", value: successfulPayments.length },
          { label: "Pending", value: pendingPayments.length },
          {
            label: "Failed / expired",
            value: unsuccessfulPayments.length,
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900"
          >
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {item.label}
            </p>
            <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {/* Successful payment total */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Total successfully collected (shown records)
        </p>
        <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
          {formatNpr(successfulAmount)}
        </p>
        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
          Based on the latest 100 payment records returned by the API.
        </p>
      </div>

      {/* Filters */}
      <PaymentFilters
        search={search}
        status={status}
        provider={provider}
        onSearchChange={setSearch}
        onStatusChange={(value) => setStatus(value as PaymentStatusFilter)}
        onProviderChange={(value) => setProvider(value as ProviderFilter)}
      />

      {/* Error message */}
      {error && (
        <div className="flex items-center justify-between gap-4 rounded-lg bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void loadPayments()}
            className="shrink-0 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Payments table */}
      <PaymentsTable
        payments={filteredPayments}
        loading={loading}
      />

      {/* Results count */}
      {!loading && !error && (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Showing {filteredPayments.length} of {payments.length} payments.
          The API currently returns the latest 100 records.
        </p>
      )}
    </div>
  );
}
