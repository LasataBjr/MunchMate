
import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";

import type {
  AdminQuotation,
  CreateQuotationInput,
  QuotationEnquiryOption,
  QuotationMachineOption,
} from "../types/quotation.types";

interface Props {
  enquiries: QuotationEnquiryOption[];
  machines: QuotationMachineOption[];
  quotation?: AdminQuotation;
  submitting: boolean;
  onSubmit: (input: CreateQuotationInput) => Promise<void>;
}

interface FormItem {
  machine_model_id: number;
  quantity: number;
  description: string;
  unit_price_paisa: number;
}

function formatNpr(paisa: number) {
  return `NPR ${(paisa / 100).toLocaleString("en-NP", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function QuotationForm({
  enquiries,
  machines,
  quotation,
  submitting,
  onSubmit,
}: Props) {
  const [enquiryId, setEnquiryId] = useState(
    quotation?.enquiry_id.toString() ?? ""
  );
  const [items, setItems] = useState<FormItem[]>([]);
  const [discount, setDiscount] = useState(
    quotation ? String(quotation.discount_paisa / 100) : "0"
  );
  const [tax, setTax] = useState(
    quotation ? String(quotation.tax_amount_paisa / 100) : "0"
  );
  const [validUntil, setValidUntil] = useState(
    quotation?.valid_until ?? ""
  );
  const [terms, setTerms] = useState(quotation?.terms ?? "");
  const [error, setError] = useState("");

  useEffect(() => {
    if (quotation?.items) {
      setItems(
        quotation.items.map((item) => ({
          machine_model_id: item.machine_model_id,
          quantity: item.quantity,
          description: item.description,
          unit_price_paisa: item.unit_price_paisa,
        }))
      );
    }
  }, [quotation]);

  const subtotal = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + item.quantity * item.unit_price_paisa,
        0
      ),
    [items]
  );

  const discountPaisa = Math.round(Number(discount || 0) * 100);
  const taxPaisa = Math.round(Number(tax || 0) * 100);
  const total = subtotal - discountPaisa + taxPaisa;

  function addItem() {
    const firstMachine = machines[0];
    if (!firstMachine) return;

    setItems((current) => [
      ...current,
      {
        machine_model_id: firstMachine.id,
        quantity: 1,
        description: `${firstMachine.name} (${firstMachine.model_number})`,
        unit_price_paisa: firstMachine.base_price_paisa,
      },
    ]);
  }

  function updateItem(index: number, changes: Partial<FormItem>) {
    setItems((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...changes } : item
      )
    );
  }

  function changeMachine(index: number, machineId: number) {
    const machine = machines.find((item) => item.id === machineId);
    if (!machine) return;

    updateItem(index, {
      machine_model_id: machine.id,
      description: `${machine.name} (${machine.model_number})`,
      unit_price_paisa: machine.base_price_paisa,
    });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!quotation && !enquiryId) {
      setError("Please select an enquiry.");
      return;
    }

    if (items.length === 0) {
      setError("Add at least one machine to the quotation.");
      return;
    }

    if (
      items.some(
        (item) =>
          !Number.isInteger(item.quantity) ||
          item.quantity <= 0 ||
          !Number.isSafeInteger(item.unit_price_paisa) ||
          item.unit_price_paisa < 0
      )
    ) {
      setError("Check the quantities and prices. They must be valid numbers.");
      return;
    }

    if (
      !Number.isFinite(discountPaisa) ||
      !Number.isFinite(taxPaisa) ||
      discountPaisa < 0 ||
      taxPaisa < 0 ||
      discountPaisa > subtotal ||
      !Number.isSafeInteger(total) ||
      total < 0
    ) {
      setError("Please check the discount, tax and quotation total.");
      return;
    }

    const input: CreateQuotationInput = {
      enquiry_id: Number(enquiryId || quotation?.enquiry_id),
      items: items.map((item) => ({
        machine_model_id: item.machine_model_id,
        quantity: item.quantity,
        description: item.description.trim() || undefined,
        unit_price_paisa: item.unit_price_paisa,
      })),
      discount_paisa: discountPaisa,
      tax_amount_paisa: taxPaisa,
      valid_until: validUntil || null,
      terms: terms.trim() || null,
    };

    try {
      await onSubmit(input);
    } catch {
      setError("The quotation could not be saved. Please try again.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {error}
        </div>
      )}

      {!quotation && (
        <div>
          <label className="mb-2 block text-sm font-medium">
            Customer enquiry *
          </label>
          <select
            required
            value={enquiryId}
            onChange={(event) => setEnquiryId(event.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 dark:border-gray-700 dark:bg-gray-900"
          >
            <option value="">Select an enquiry</option>
            {enquiries.map((enquiry) => (
              <option key={enquiry.id} value={enquiry.id}>
                {enquiry.enquiry_number} — {enquiry.customer_name} ({enquiry.status})
              </option>
            ))}
          </select>
          {enquiries.length === 0 && (
            <p className="mt-1 text-xs text-gray-500">
              No eligible enquiries are currently available.
            </p>
          )}
        </div>
      )}

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold">Quotation items</h3>
            <p className="text-sm text-gray-500">
              Add the machines and quantities being quoted.
            </p>
          </div>
          <button
            type="button"
            onClick={addItem}
            disabled={machines.length === 0}
            className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-white dark:text-gray-900"
          >
            <Plus size={16} /> Add machine
          </button>
        </div>

        {items.map((item, index) => (
          <div
            key={index}
            className="grid gap-3 rounded-xl border border-gray-200 p-4 dark:border-gray-700 md:grid-cols-12"
          >
            <div className="md:col-span-4">
              <label className="mb-1 block text-xs font-medium">Machine</label>
              <select
                value={item.machine_model_id}
                onChange={(event) =>
                  changeMachine(index, Number(event.target.value))
                }
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 dark:border-gray-700 dark:bg-gray-900"
              >
                {machines.map((machine) => (
                  <option key={machine.id} value={machine.id}>
                    {machine.name} ({machine.model_number})
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="mb-1 block text-xs font-medium">Quantity</label>
              <input
                type="number"
                min="1"
                step="1"
                value={item.quantity}
                onChange={(event) =>
                  updateItem(index, { quantity: Number(event.target.value) })
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-gray-700 dark:bg-gray-900"
              />
            </div>

            <div className="md:col-span-3">
              <label className="mb-1 block text-xs font-medium">
                Unit price (NPR)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={item.unit_price_paisa / 100}
                onChange={(event) =>
                  updateItem(index, {
                    unit_price_paisa: Math.round(
                      Number(event.target.value) * 100
                    ),
                  })
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-gray-700 dark:bg-gray-900"
              />
            </div>

            <div className="flex items-end justify-between gap-2 md:col-span-3">
              <p className="pb-2 text-sm font-medium">
                {formatNpr(item.quantity * item.unit_price_paisa)}
              </p>
              <button
                type="button"
                onClick={() =>
                  setItems((current) =>
                    current.filter((_, itemIndex) => itemIndex !== index)
                  )
                }
                className="rounded-lg p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
                aria-label="Remove item"
              >
                <Trash2 size={17} />
              </button>
            </div>

            <div className="md:col-span-12">
              <label className="mb-1 block text-xs font-medium">
                Description
              </label>
              <input
                value={item.description}
                onChange={(event) =>
                  updateItem(index, { description: event.target.value })
                }
                maxLength={500}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-gray-700 dark:bg-gray-900"
              />
            </div>
          </div>
        ))}
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <div>
          <label className="mb-1 block text-sm font-medium">
            Discount (NPR)
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={discount}
            onChange={(event) => setDiscount(event.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-gray-700 dark:bg-gray-900"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Tax (NPR)</label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={tax}
            onChange={(event) => setTax(event.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-gray-700 dark:bg-gray-900"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">
            Valid until
          </label>
          <input
            type="date"
            value={validUntil}
            onChange={(event) => setValidUntil(event.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-gray-700 dark:bg-gray-900"
          />
        </div>
      </section>

      <div>
        <label className="mb-1 block text-sm font-medium">
          Terms and conditions
        </label>
        <textarea
          rows={4}
          maxLength={5000}
          value={terms}
          onChange={(event) => setTerms(event.target.value)}
          placeholder="Enter payment, delivery or warranty terms..."
          className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-gray-700 dark:bg-gray-900"
        />
      </div>

      <div className="ml-auto max-w-sm space-y-2 rounded-xl bg-gray-50 p-4 dark:bg-gray-800">
        <div className="flex justify-between text-sm">
          <span>Subtotal</span><span>{formatNpr(subtotal)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span>Discount</span><span>- {formatNpr(discountPaisa)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span>Tax</span><span>{formatNpr(taxPaisa)}</span>
        </div>
        <div className="flex justify-between border-t border-gray-200 pt-2 font-bold dark:border-gray-700">
          <span>Total</span><span>{formatNpr(total)}</span>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={submitting || items.length === 0}
          className="rounded-lg bg-[#C31C2A] px-6 py-2.5 font-semibold text-white hover:bg-[#A31C28] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? "Saving..." : quotation ? "Save changes" : "Create draft"}
        </button>
      </div>
    </form>
  );
}
