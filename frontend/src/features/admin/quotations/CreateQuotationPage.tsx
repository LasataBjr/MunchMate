
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import { getAdminEnquiries } from "../../../services/api/enquiries.api";
import { getAdminMachines } from "../../../services/api/machines.api";
import { createAdminQuotation } from "../../../services/api/quotations.api";

import QuotationForm from "./components/QuotationForm";

import type {
  CreateQuotationInput,
  QuotationEnquiryOption,
  QuotationMachineOption,
} from "./types/quotation.types";

export default function CreateQuotationPage() {
  const navigate = useNavigate();

  const [enquiries, setEnquiries] = useState<QuotationEnquiryOption[]>([]);
  const [machines, setMachines] = useState<QuotationMachineOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadOptions() {
      try {
        const [enquiryResponse, machineResponse] = await Promise.all([
          getAdminEnquiries(),
          getAdminMachines(),
        ]);

        // These fields should match your existing admin API response types.
        const enquiryOptions =
          enquiryResponse.enquiries as unknown as QuotationEnquiryOption[];

        const machineOptions =
          machineResponse.machines as unknown as QuotationMachineOption[];

        setEnquiries(
          enquiryOptions.filter((enquiry) =>
            ["new", "reviewing", "quoted"].includes(enquiry.status)
          )
        );

        setMachines(
          machineOptions.filter((machine) => machine.is_active === 1)
        );
      } catch {
        setError("Unable to load enquiries and machine models.");
      } finally {
        setLoading(false);
      }
    }

    void loadOptions();
  }, []);

  async function handleCreate(input: CreateQuotationInput) {
    setSubmitting(true);
    setError("");

    try {
      const response = await createAdminQuotation(input);
      navigate(`/admin/quotations/${response.quotation.id}`);
    } catch (err) {
      setError("Could not create the quotation. Check the enquiry and machine selections.");
      throw err;
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <p className="p-6 text-gray-500">Loading quotation form...</p>;
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link
        to="/admin/quotations"
        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 dark:hover:text-white"
      >
        <ArrowLeft size={16} /> Back to quotations
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Create quotation
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Prepare a draft quotation for a customer enquiry.
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {error}
        </div>
      )}

      {machines.length === 0 && (
        <div className="rounded-lg bg-orange-50 p-3 text-sm text-orange-800 dark:bg-orange-950 dark:text-orange-200">
          There are no active machine models available. Activate or create a machine before preparing a quotation.
        </div>
      )}

      <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900 sm:p-6">
        <QuotationForm
          enquiries={enquiries}
          machines={machines}
          submitting={submitting}
          onSubmit={handleCreate}
        />
      </div>
    </div>
  );
}
