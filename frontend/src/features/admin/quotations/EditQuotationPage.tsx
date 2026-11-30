
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import {
  getAdminQuotationById,
  updateAdminQuotation,
} from "../../../services/api/quotations.api";

import { getAdminMachines } from "../../../services/api/machines.api";

import QuotationForm from "./components/QuotationForm";

import type {
  AdminQuotation,
  CreateQuotationInput,
  QuotationMachineOption,
} from "./types/quotation.types";

export default function EditQuotationPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [quotation, setQuotation] = useState<AdminQuotation | null>(null);
  const [machines, setMachines] = useState<QuotationMachineOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadData() {
      if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
        setError("Invalid quotation ID.");
        setLoading(false);
        return;
      }

      try {
        const [quotationResponse, machineResponse] = await Promise.all([
          getAdminQuotationById(Number(id)),
          getAdminMachines(),
        ]);

        setQuotation(quotationResponse.quotation);

        const machineOptions =
          machineResponse.machines as unknown as QuotationMachineOption[];

        // Include inactive models already used in this draft so existing
        // quotation items remain visible while editing.
        const currentItems = quotationResponse.quotation.items ?? [];
        const usedMachineIds = new Set(
          currentItems.map((item) => item.machine_model_id)
        );

        setMachines(
          machineOptions.filter(
            (machine) => machine.is_active === 1 || usedMachineIds.has(machine.id)
          )
        );
      } catch {
        setError("Unable to load the quotation.");
      } finally {
        setLoading(false);
      }
    }

    void loadData();
  }, [id]);

  async function handleUpdate(input: CreateQuotationInput) {
    if (!quotation) return;

    setSubmitting(true);
    setError("");

    try {
      await updateAdminQuotation(quotation.id, {
        items: input.items,
        discount_paisa: input.discount_paisa,
        tax_amount_paisa: input.tax_amount_paisa,
        valid_until: input.valid_until,
        terms: input.terms,
      });

      navigate(`/admin/quotations/${quotation.id}`);
    } catch (err) {
      setError("Could not update the quotation. It may no longer be editable.");
      throw err;
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <p className="p-6 text-gray-500">Loading quotation...</p>;
  }

  if (error || !quotation) {
    return (
      <div className="space-y-4">
        <p className="text-red-600">{error || "Quotation not found."}</p>
        <Link to="/admin/quotations" className="text-sm underline">
          Back to quotations
        </Link>
      </div>
    );
  }

  if (quotation.status !== "draft") {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-bold">Quotation cannot be edited</h1>
        <p className="text-sm text-gray-500">
          Only draft quotations can be edited. To make changes to a sent quotation,
          create a new version instead.
        </p>
        <Link
          to={`/admin/quotations/${quotation.id}`}
          className="text-sm font-medium text-[#C31C2A] underline"
        >
          Return to quotation
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link
        to={`/admin/quotations/${quotation.id}`}
        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 dark:hover:text-white"
      >
        <ArrowLeft size={16} /> Back to quotation
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Edit quotation
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          {quotation.quotation_number} · Draft
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900 sm:p-6">
        <QuotationForm
          quotation={quotation}
          enquiries={[]}
          machines={machines}
          submitting={submitting}
          onSubmit={handleUpdate}
        />
      </div>
    </div>
  );
}
