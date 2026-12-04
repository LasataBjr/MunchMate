
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock,
  Mail,
  Package,
  Phone,
  RefreshCw,
  Save,
  User,
  AlertCircle,
} from "lucide-react";

import {
  getAdminEnquiryById,
  updateAdminEnquiryStatus,
} from "../../../services/api/enquiries.api";
import { usePageTitle } from '../../../utils/usePageTitle';

import type {
  AdminEnquiryDetails,
  EnquiryStatus,
} from "./types/enquiry.types";

const statusLabels: Record<EnquiryStatus, string> = {
  new: "New",
  reviewing: "Reviewing",
  quoted: "Quoted",
  converted: "Converted",
  cancelled: "Cancelled",
};

const allowedEnquiryTransitions: Record<
  EnquiryStatus,
  EnquiryStatus[]
> = {
  new: ["reviewing", "cancelled"],
  reviewing: ["cancelled"],
  quoted: ["reviewing", "converted", "cancelled"],
  converted: [],
  cancelled: [],
};

function formatDate(date: string) {
  return new Date(date).toLocaleString("en-NP", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function StatusBadge({ status }: { status: EnquiryStatus }) {
  const styles: Record<EnquiryStatus, string> = {
    new: "bg-blue-50 text-blue-700 ring-blue-600/20",
    reviewing: "bg-amber-50 text-amber-700 ring-amber-600/20",
    quoted: "bg-purple-50 text-purple-700 ring-purple-600/20",
    converted: "bg-green-50 text-green-700 ring-green-600/20",
    cancelled: "bg-red-50 text-red-700 ring-red-600/20",
  };

  const labels: Record<EnquiryStatus, string> = {
    new: "New",
    reviewing: "Reviewing",
    quoted: "Quoted",
    converted: "Converted",
    cancelled: "Cancelled",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}

function SectionCard({
  title,
  description,
  icon: Icon,
  children,
}: {
  title: string;
  description?: string;
  icon: typeof User;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-center gap-3 border-b border-gray-200 px-5 py-4 dark:border-gray-800">
        <div className="rounded-lg bg-red-50 p-2 dark:bg-red-950/40">
          <Icon size={19} className="text-[#C31C2A]" />
        </div>

        <div>
          <h2 className="font-semibold text-gray-900 dark:text-white">
            {title}
          </h2>

          {description && (
            <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
              {description}
            </p>
          )}
        </div>
      </div>

      <div className="p-5">{children}</div>
    </section>
  );
}

function InfoItem({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon?: typeof User;
}) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
        {label}
      </p>

      <div className="mt-1.5 flex items-center gap-2">
        {Icon && <Icon size={15} className="shrink-0 text-gray-400" />}

        <p className="break-words text-sm font-medium text-gray-900 dark:text-white">
          {value}
        </p>
      </div>
    </div>
  );
}

function EnquiryDetailsPage() {
  usePageTitle("Enquiry details");
  const { id } = useParams<{ id: string }>();

  const [enquiry, setEnquiry] = useState<AdminEnquiryDetails | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<EnquiryStatus>("new");

  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  const [error, setError] = useState("");
  const [updateError, setUpdateError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    async function loadEnquiry() {
      const enquiryId = Number(id);

      if (!id || !Number.isInteger(enquiryId) || enquiryId <= 0) {
        setError("Invalid enquiry ID.");
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError("");

        const response = await getAdminEnquiryById(enquiryId);

        setEnquiry(response.enquiry);
        setSelectedStatus(response.enquiry.status);
      } catch (err) {
        console.error("Failed to load enquiry:", err);
        setError("Unable to load this enquiry. It may not exist or you may not have permission to view it.");
      } finally {
        setIsLoading(false);
      }
    }

    void loadEnquiry();
  }, [id]);

  async function handleStatusUpdate() {
    if (!enquiry || selectedStatus === enquiry.status) {
      return;
    }

    try {
      setIsUpdating(true);
      setUpdateError("");
      setSuccessMessage("");

      const response = await updateAdminEnquiryStatus(enquiry.id, {
        status: selectedStatus,
      });

      // The update endpoint returns only basic enquiry information.
      // Keep the customer and machine details already loaded on this page.
      setEnquiry((current) =>
        current
          ? {
              ...current,
              status: response.enquiry.status,
              updated_at: response.enquiry.updated_at,
            }
          : current
      );

      setSelectedStatus(response.enquiry.status);
      setSuccessMessage("Enquiry status updated successfully.");
    } catch (err) {
      console.error("Failed to update enquiry status:", err);
      setUpdateError("Unable to update the enquiry status. Please try again.");
    } finally {
      setIsUpdating(false);
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-5">
        <div className="h-8 w-56 animate-pulse rounded bg-gray-200 dark:bg-gray-800" />
        <div className="h-40 animate-pulse rounded-xl bg-gray-100 dark:bg-gray-900" />
        <div className="h-64 animate-pulse rounded-xl bg-gray-100 dark:bg-gray-900" />
      </div>
    );
  }

  if (error || !enquiry) {
    return (
      <div className="space-y-5">
        <Link
          to="/admin/enquiries"
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-[#C31C2A] dark:text-gray-300"
        >
          <ArrowLeft size={17} />
          Back to enquiries
        </Link>

        <div className="rounded-xl border border-red-200 bg-red-50 p-6 dark:border-red-900 dark:bg-red-950/30">
          <div className="flex items-center gap-2 text-red-700 dark:text-red-300">
            <AlertCircle size={20} />
            <p className="font-semibold">Unable to display enquiry</p>
          </div>

          <p className="mt-2 text-sm text-red-600 dark:text-red-300">
            {error || "Enquiry not found."}
          </p>
        </div>
      </div>
    );
  }

  const availableStatuses = allowedEnquiryTransitions[enquiry.status];
  const isFinalStatus = availableStatuses.length === 0;

  const customerDisplayName =
    enquiry.customer_type === "company" && enquiry.company_name
      ? enquiry.company_name
      : enquiry.customer_name;

  return (
    <div className="space-y-6">
      {/* Back navigation */}
      <Link
        to="/admin/enquiries"
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-[#C31C2A] dark:text-gray-300"
      >
        <ArrowLeft size={17} />
        Back to enquiries
      </Link>

      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              {enquiry.enquiry_number}
            </h1>

            <StatusBadge status={enquiry.status} />
          </div>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Review customer requirements and manage this enquiry.
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
          <CalendarDays size={16} />
          Submitted {formatDate(enquiry.created_at)}
        </div>
      </div>

      {/* Overview cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <ClipboardList size={17} />
            Enquiry ID
          </div>

          <p className="mt-2 text-xl font-bold text-gray-900 dark:text-white">
            #{enquiry.id}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <Package size={17} />
            Requested machines
          </div>

          <p className="mt-2 text-xl font-bold text-gray-900 dark:text-white">
            {enquiry.items.length}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <Clock size={17} />
            Last updated
          </div>

          <p className="mt-2 text-sm font-semibold text-gray-900 dark:text-white">
            {formatDate(enquiry.updated_at)}
          </p>
        </div>
      </div>

      {/* Main content */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          {/* Customer information */}
          <SectionCard
            title="Customer information"
            description="Contact details of the person who submitted this enquiry."
            icon={User}
          >
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <InfoItem
                label="Customer name"
                value={enquiry.customer_name}
                icon={User}
              />

              <InfoItem
                label="Customer type"
                value={
                  enquiry.customer_type === "company"
                    ? "Company"
                    : "Individual"
                }
                icon={Building2}
              />

              {enquiry.company_name && (
                <InfoItem
                  label="Company name"
                  value={enquiry.company_name}
                  icon={Building2}
                />
              )}

              <InfoItem
                label="Email address"
                value={enquiry.email}
                icon={Mail}
              />

              <InfoItem
                label="Phone number"
                value={enquiry.phone || "Not provided"}
                icon={Phone}
              />

              <InfoItem
                label="Customer ID"
                value={`#${enquiry.customer_id}`}
              />
            </div>
          </SectionCard>

          {/* Requested machines */}
          <SectionCard
            title="Requested machines"
            description="Machines and quantities requested by the customer."
            icon={Package}
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[550px] text-left">
                <thead>
                  <tr className="border-b border-gray-200 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:border-gray-800 dark:text-gray-400">
                    <th className="pb-3 pr-4">Machine</th>
                    <th className="px-4 pb-3">Model number</th>
                    <th className="px-4 pb-3 text-center">Quantity</th>
                    <th className="pl-4 pb-3">Notes</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {enquiry.items.map((item) => (
                    <tr key={item.id}>
                      <td className="py-4 pr-4">
                        <p className="text-sm font-semibold text-gray-900 dark:text-white">
                          {item.machine_name}
                        </p>
                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                          Machine ID: {item.machine_model_id}
                        </p>
                      </td>

                      <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-300">
                        {item.model_number}
                      </td>

                      <td className="px-4 py-4 text-center">
                        <span className="inline-flex min-w-9 justify-center rounded-lg bg-gray-100 px-2.5 py-1.5 text-sm font-semibold text-gray-800 dark:bg-gray-800 dark:text-gray-200">
                          {item.quantity}
                        </span>
                      </td>

                      <td className="max-w-[180px] pl-4 py-4 text-sm text-gray-600 dark:text-gray-300">
                        {item.notes || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {enquiry.items.length === 0 && (
              <p className="py-6 text-center text-sm text-gray-500 dark:text-gray-400">
                No machine items were found for this enquiry.
              </p>
            )}
          </SectionCard>

          {/* Customer message */}
          <SectionCard
            title="Customer message"
            description="Additional requirements or information provided by the customer."
            icon={ClipboardList}
          >
            {enquiry.message ? (
              <p className="whitespace-pre-wrap text-sm leading-7 text-gray-700 dark:text-gray-300">
                {enquiry.message}
              </p>
            ) : (
              <p className="text-sm italic text-gray-500 dark:text-gray-400">
                The customer did not provide an additional message.
              </p>
            )}
          </SectionCard>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Status management */}
          <SectionCard
            title="Manage enquiry"
            description="Update the current enquiry status."
            icon={RefreshCw}
          >
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="enquiry-status"
                  className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Enquiry status
                </label>

                <select
                id="enquiry-status"
                value={selectedStatus}
                onChange={(event) => {
                    setSelectedStatus(event.target.value as EnquiryStatus);
                    setSuccessMessage("");
                    setUpdateError("");
                }}
                disabled={isUpdating || isFinalStatus}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-[#C31C2A] focus:ring-2 focus:ring-[#C31C2A]/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                >
                <option value={enquiry.status}>
                    Current: {statusLabels[enquiry.status]}
                </option>

                {availableStatuses.map((status) => (
                    <option key={status} value={status}>
                    {statusLabels[status]}
                    </option>
                ))}
                </select>
                
                {isFinalStatus && (
                    <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                        This enquiry has reached its final status and cannot be changed.
                    </p>
                )}
              </div>

              {updateError && (
                <div className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />
                  {updateError}
                </div>
              )}

              {successMessage && (
                <div className="flex items-start gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-green-950/30 dark:text-green-300">
                  <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
                  {successMessage}
                </div>
              )}

              <button
                type="button"
                onClick={() => void handleStatusUpdate()}
                disabled={
                  isUpdating || selectedStatus === enquiry.status
                }
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#C31C2A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#A31C28] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isUpdating ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" />
                    Updating...
                  </>
                ) : (
                  <>
                    <Save size={16} />
                    Save status
                  </>
                )}
              </button>

              <p className="text-xs leading-5 text-gray-500 dark:text-gray-400">
                Sending a quotation marks the enquiry as quoted and lets the customer review the offer.
              </p>
              {!isFinalStatus && (
                <Link to={`/admin/quotations/create?enquiryId=${enquiry.id}`}
                  className="inline-flex font-semibold text-accent hover:underline">
                  Create quotation
                </Link>
              )}
            </div>
          </SectionCard>

          {/* Enquiry record */}
          <SectionCard
            title="Record information"
            description="Basic enquiry record details."
            icon={CalendarDays}
          >
            <div className="space-y-4">
              <InfoItem
                label="Enquiry number"
                value={enquiry.enquiry_number}
              />

              <InfoItem
                label="Created at"
                value={formatDate(enquiry.created_at)}
              />

              <InfoItem
                label="Last updated"
                value={formatDate(enquiry.updated_at)}
              />

              <InfoItem
                label="Customer record"
                value={`Customer #${enquiry.customer_id}`}
              />
            </div>
          </SectionCard>

          {/* Customer link */}
          <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center gap-2">
              <User size={18} className="text-[#C31C2A]" />
              <h3 className="font-semibold text-gray-900 dark:text-white">
                Customer record
              </h3>
            </div>

            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              {customerDisplayName}
            </p>

            <Link
              to={`/admin/customers/${enquiry.customer_id}`}
              className="mt-4 inline-flex text-sm font-semibold text-[#C31C2A] hover:underline"
            >
              View customer details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EnquiryDetailsPage;
