
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Pencil, Send } from "lucide-react";

import {
  getAdminQuotationById,
  sendAdminQuotation,
} from "../../../services/api/quotations.api";

import type { AdminQuotation } from "./types/quotation.types";
import QuotationStatusBadge from "./components/QuotationStatusBadge";
import QuotationItemsTable from "./components/QuotationItemsTable";

function formatNpr(paisa: number) {
  return `NPR ${(paisa / 100).toLocaleString("en-NP", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function QuotationDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [quotation, setQuotation] = useState<AdminQuotation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function loadQuotation() {
    if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
      setError("Invalid quotation ID.");
      setLoading(false);
      return;
    }

    try {
      const response = await getAdminQuotationById(Number(id));
      setQuotation(response.quotation);
    } catch {
      setError("Unable to load this quotation.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadQuotation();
    // Load only when the route ID changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function handleSend() {
    if (!quotation) return;

    const confirmed = window.confirm(
      "Send this quotation to the customer? The customer will be able to accept or reject it."
    );

    if (!confirmed) return;

    try {
      setSending(true);
      await sendAdminQuotation(quotation.id);
      await loadQuotation();
    } catch {
      setError("Could not send the quotation. Please check its current status.");
    } finally {
      setSending(false);
    }
  }

  if (loading) {
    return <p className="p-6 text-gray-500">Loading quotation...</p>;
  }

  if (error || !quotation) {
    return (
      <div className="space-y-4">
        <p className="text-red-600">{error || "Quotation not found."}</p>
        <button onClick={() => navigate("/admin/quotations")} className="text-sm underline">
          Back to quotations
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to="/admin/quotations"
        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 dark:hover:text-white"
      >
        <ArrowLeft size={16} /> Back to quotations
      </Link>

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              {quotation.quotation_number}
            </h1>
            <QuotationStatusBadge status={quotation.status} />
          </div>
          <p className="mt-1 text-sm text-gray-500">
            Version {quotation.version_number} · Enquiry {quotation.enquiry_number}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {quotation.status === "draft" && (
            <>
              <Link
                to={`/admin/quotations/${quotation.id}/edit`}
                className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold dark:border-gray-700"
              >
                <Pencil size={16} /> Edit draft
              </Link>
              <button
                onClick={handleSend}
                disabled={sending}
                className="inline-flex items-center gap-2 rounded-lg bg-[#C31C2A] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                <Send size={16} /> {sending ? "Sending..." : "Send quotation"}
              </button>
            </>
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-xl border border-gray-200 p-5 dark:border-gray-700">
          <h2 className="mb-3 font-semibold">Customer</h2>
          <p className="font-medium">
            {quotation.company_name || quotation.customer_name}
          </p>
          <p className="mt-1 text-sm text-gray-500">{quotation.customer_email}</p>
          <p className="text-sm text-gray-500">
            {quotation.customer_phone || "No phone provided"}
          </p>
        </section>

        <section className="rounded-xl border border-gray-200 p-5 dark:border-gray-700">
          <h2 className="mb-3 font-semibold">Quotation information</h2>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            Enquiry: {quotation.enquiry_number}
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            Created by: {quotation.created_by_name}
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            Created: {new Date(quotation.created_at).toLocaleString()}
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            Valid until: {quotation.valid_until || "Not specified"}
          </p>
        </section>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Quoted machines</h2>
        <QuotationItemsTable items={quotation.items ?? []} />
      </section>

      <section className="ml-auto max-w-sm space-y-3 rounded-xl border border-gray-200 p-5 dark:border-gray-700">
        <div className="flex justify-between text-sm">
          <span>Subtotal</span>
          <span>{formatNpr(quotation.subtotal_paisa)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span>Discount</span>
          <span>- {formatNpr(quotation.discount_paisa)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span>Tax</span>
          <span>{formatNpr(quotation.tax_amount_paisa)}</span>
        </div>
        <div className="flex justify-between border-t border-gray-200 pt-3 font-bold dark:border-gray-700">
          <span>Total</span>
          <span>{formatNpr(quotation.total_amount_paisa)}</span>
        </div>
      </section>

      {quotation.terms && (
        <section className="rounded-xl border border-gray-200 p-5 dark:border-gray-700">
          <h2 className="mb-2 font-semibold">Terms and conditions</h2>
          <p className="whitespace-pre-wrap text-sm text-gray-600 dark:text-gray-300">
            {quotation.terms}
          </p>
        </section>
      )}
    </div>
  );
}
