import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { getAdminQuotations } from "../../../../services/api/quotations.api";
import {
  createOrder,
  getQuotationRemainingItems,
} from "../../../../services/api/orders.api";

import type { AdminQuotation } from "../../quotations/types/quotation.types";

import type {
  RemainingQuotationItem,
  QuotationRemainingResponse,
  CreateOrderItemInput,
} from "../types/order.types";

function formatNpr(paisa: number) {
  return `NPR ${(paisa / 100).toLocaleString("en-NP", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function getErrorMessage(error: unknown) {
  const apiError = error as {
    response?: { data?: { message?: string } };
  };

  return (
    apiError.response?.data?.message ||
    "Something went wrong. Please try again."
  );
}

export default function CreateOrderForm() {
  const navigate = useNavigate();

  const [quotations, setQuotations] = useState<AdminQuotation[]>([]);
  const [quotationId, setQuotationId] = useState("");
  const [quotationData, setQuotationData] =
    useState<QuotationRemainingResponse | null>(null);

  const [quantities, setQuantities] = useState<Record<number, number>>({});
  const [loadingQuotations, setLoadingQuotations] = useState(true);
  const [loadingItems, setLoadingItems] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadQuotations() {
      try {
        const response = await getAdminQuotations();

        setQuotations(
          response.quotations.filter(
            (quotation) => quotation.status === "accepted"
          )
        );
      } catch {
        setError("Unable to load accepted quotations.");
      } finally {
        setLoadingQuotations(false);
      }
    }

    void loadQuotations();
  }, []);

  useEffect(() => {
    if (!quotationId) {
      setQuotationData(null);
      setQuantities({});
      return;
    }

    let active = true;

    async function loadRemainingItems() {
      try {
        setLoadingItems(true);
        setError("");
        setQuotationData(null);
        setQuantities({});

        const response = await getQuotationRemainingItems(
          Number(quotationId)
        );

        if (active) setQuotationData(response);
      } catch (error) {
        if (active) setError(getErrorMessage(error));
      } finally {
        if (active) setLoadingItems(false);
      }
    }

    void loadRemainingItems();

    return () => {
      active = false;
    };
  }, [quotationId]);

  const selectedItems = useMemo(() => {
    return Object.entries(quantities)
      .filter(([, quantity]) => quantity > 0)
      .map(([id, quantity]) => ({
        quotation_item_id: Number(id),
        quantity,
      }));
  }, [quantities]);

  const selectedSubtotal = useMemo(() => {
    if (!quotationData) return 0;

    return selectedItems.reduce((total, selected) => {
      const item = quotationData.items.find(
        (entry) => entry.quotation_item_id === selected.quotation_item_id
      );

      return total + (item?.unit_price_paisa ?? 0) * selected.quantity;
    }, 0);
  }, [quotationData, selectedItems]);

  function updateQuantity(
    item: RemainingQuotationItem,
    value: number
  ) {
    const safeValue = Math.max(
      0,
      Math.min(item.remaining_quantity, value)
    );

    setQuantities((previous) => ({
      ...previous,
      [item.quotation_item_id]: safeValue,
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!quotationId || !quotationData) {
      setError("Please select a quotation.");
      return;
    }

    if (selectedItems.length === 0) {
      setError("Please select at least one machine.");
      return;
    }

    const items: CreateOrderItemInput[] = selectedItems;

    try {
      setSubmitting(true);
      setError("");

      const response = await createOrder({
        quotation_id: Number(quotationId),
        items,
      });

      navigate(`/admin/orders/${response.order.id}`);
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <section className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          Select accepted quotation
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Only accepted quotations can be converted into orders.
        </p>

        <select
          value={quotationId}
          onChange={(event) => setQuotationId(event.target.value)}
          disabled={loadingQuotations || submitting}
          className="mt-4 w-full rounded-lg border border-gray-300 bg-white px-3 py-3 dark:border-gray-700 dark:bg-gray-900"
        >
          <option value="">
            {loadingQuotations
              ? "Loading quotations..."
              : "Choose a quotation"}
          </option>

          {quotations.map((quotation) => (
            <option key={quotation.id} value={quotation.id}>
              {quotation.quotation_number} —{" "}
              {quotation.company_name || quotation.customer_name}
            </option>
          ))}
        </select>

        {!loadingQuotations && quotations.length === 0 && (
          <p className="mt-3 text-sm text-amber-600">
            No accepted quotations are currently available.
          </p>
        )}
      </section>

      {loadingItems && (
        <div className="rounded-xl border border-gray-200 p-8 text-center text-gray-500 dark:border-gray-700">
          Loading quotation items...
        </div>
      )}

      {quotationData && !loadingItems && (
        <>
          <section className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Customer information
            </h2>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-gray-500">Customer</p>
                <p className="mt-1 font-medium text-gray-900 dark:text-white">
                  {quotationData.quotation.company_name ||
                    quotationData.quotation.customer_name}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Quotation</p>
                <p className="mt-1 font-medium text-gray-900 dark:text-white">
                  {quotationData.quotation.quotation_number}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Quotation total</p>
                <p className="mt-1 font-medium text-gray-900 dark:text-white">
                  {formatNpr(quotationData.quotation.total_amount_paisa)}
                </p>
              </div>
            </div>
          </section>

          <section className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
            <div className="border-b border-gray-200 p-5 dark:border-gray-700">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Select machines and quantities
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Choose how many units to include in this order. You can create
                another order later for the remaining quantities.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                  <tr>
                    <th className="px-4 py-3">Machine</th>
                    <th className="px-4 py-3">Quoted</th>
                    <th className="px-4 py-3">Already ordered</th>
                    <th className="px-4 py-3">Remaining</th>
                    <th className="px-4 py-3">Unit price</th>
                    <th className="px-4 py-3">Order quantity</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {quotationData.items.map((item) => {
                    const quantity = quantities[item.quotation_item_id] ?? 0;

                    return (
                      <tr key={item.quotation_item_id}>
                        <td className="px-4 py-4">
                          <p className="font-medium text-gray-900 dark:text-white">
                            {item.current_machine_name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {item.model_number}
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            {item.description}
                          </p>
                        </td>

                        <td className="px-4 py-4">
                          {item.quoted_quantity}
                        </td>

                        <td className="px-4 py-4">
                          {item.ordered_quantity}
                        </td>

                        <td className="px-4 py-4 font-semibold">
                          {item.remaining_quantity}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4">
                          {formatNpr(item.unit_price_paisa)}
                        </td>

                        <td className="px-4 py-4">
                          <input
                            type="number"
                            min={0}
                            max={item.remaining_quantity}
                            step={1}
                            disabled={
                              item.remaining_quantity === 0 || submitting
                            }
                            value={quantity}
                            onChange={(event) =>
                              updateQuantity(
                                item,
                                Number(event.target.value)
                              )
                            }
                            className="w-24 rounded-lg border border-gray-300 bg-white px-3 py-2 dark:border-gray-700 dark:bg-gray-900"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {quotationData.items.every(
              (item) => item.remaining_quantity === 0
            ) && (
              <p className="p-5 text-sm text-amber-600">
                All quantities in this quotation have already been ordered.
              </p>
            )}
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Order summary
            </h2>

            <div className="mt-4 flex items-center justify-between">
              <span className="text-sm text-gray-500">
                Selected machine quantity
              </span>
              <span className="font-semibold text-gray-900 dark:text-white">
                {selectedItems.reduce(
                  (total, item) => total + item.quantity,
                  0
                )}
              </span>
            </div>

            <div className="mt-3 flex items-center justify-between">
              <span className="text-sm text-gray-500">
                Selected subtotal before quotation discount/tax allocation
              </span>
              <span className="text-lg font-bold text-gray-900 dark:text-white">
                {formatNpr(selectedSubtotal)}
              </span>
            </div>

            <p className="mt-3 text-xs text-gray-500">
              The backend calculates the final order discount, tax and total
              using the original quotation allocation.
            </p>
          </section>
        </>
      )}

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="flex flex-wrap justify-end gap-3">
        <button
          type="button"
          onClick={() => navigate("/admin/orders")}
          className="rounded-lg border border-gray-300 px-5 py-2.5 font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={
            submitting ||
            loadingItems ||
            !quotationData ||
            selectedItems.length === 0
          }
          className="rounded-lg bg-[#C31C2A] px-5 py-2.5 font-semibold text-white hover:bg-[#A31C28] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? "Creating order..." : "Create order"}
        </button>
      </div>
    </form>
  );
}