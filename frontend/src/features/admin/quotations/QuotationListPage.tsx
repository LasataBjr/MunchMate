
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Eye, Plus, Search } from "lucide-react";

import { getAdminQuotations } from "../../../services/api/quotations.api";
import type {
  AdminQuotation,
  QuotationStatus,
} from "./types/quotation.types";
import QuotationStatusBadge from "./components/QuotationStatusBadge";

function formatNpr(paisa: number) {
  return `NPR ${(paisa / 100).toLocaleString("en-NP", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function QuotationListPage() {
  const [quotations, setQuotations] = useState<AdminQuotation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const response = await getAdminQuotations();
        setQuotations(response.quotations);
      } catch {
        setError("Unable to load quotations. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, []);

  const filteredQuotations = useMemo(() => {
    const term = search.toLowerCase().trim();

    return quotations.filter((quotation) => {
      const matchesSearch =
        !term ||
        quotation.quotation_number.toLowerCase().includes(term) ||
        quotation.enquiry_number.toLowerCase().includes(term) ||
        quotation.customer_name.toLowerCase().includes(term) ||
        (quotation.company_name ?? "").toLowerCase().includes(term);

      const matchesStatus =
        status === "all" || quotation.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [quotations, search, status]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Quotations
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Prepare, manage and track customer quotations.
          </p>
        </div>

        <Link
          to="/admin/quotations/create"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#C31C2A] px-4 py-2.5 font-semibold text-white hover:bg-[#A31C28]"
        >
          <Plus size={18} /> Create quotation
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search quotation, enquiry or customer..."
            className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-3 dark:border-gray-700 dark:bg-gray-900"
          />
        </div>

        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 dark:border-gray-700 dark:bg-gray-900"
        >
          <option value="all">All statuses</option>
          <option value="draft">Draft</option>
          <option value="sent">Sent</option>
          <option value="accepted">Accepted</option>
          <option value="rejected">Rejected</option>
          <option value="expired">Expired</option>
          <option value="superseded">Superseded</option>
        </select>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-600 dark:bg-gray-800 dark:text-gray-300">
            <tr>
              <th className="px-4 py-3">Quotation</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Enquiry</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Created</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-gray-500">
                  Loading quotations...
                </td>
              </tr>
            ) : filteredQuotations.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-gray-500">
                  No quotations found.
                </td>
              </tr>
            ) : (
              filteredQuotations.map((quotation) => (
                <tr key={quotation.id}>
                  <td className="px-4 py-4">
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {quotation.quotation_number}
                    </p>
                    <p className="text-xs text-gray-500">
                      Version {quotation.version_number}
                    </p>
                  </td>
                  <td className="px-4 py-4">
                    <p className="font-medium text-gray-800 dark:text-gray-200">
                      {quotation.company_name || quotation.customer_name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {quotation.customer_email}
                    </p>
                  </td>
                  <td className="px-4 py-4">{quotation.enquiry_number}</td>
                  <td className="whitespace-nowrap px-4 py-4 font-medium">
                    {formatNpr(quotation.total_amount_paisa)}
                  </td>
                  <td className="px-4 py-4">
                    <QuotationStatusBadge
                      status={quotation.status as QuotationStatus}
                    />
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-gray-500">
                    {new Date(quotation.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-4 text-right">
                    <Link
                      to={`/admin/quotations/${quotation.id}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
                    >
                      <Eye size={16} /> View
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <p className="text-sm text-gray-500">
        Showing {filteredQuotations.length} of {quotations.length} quotations.
        The API currently returns the latest 50.
      </p>
    </div>
  );
}
