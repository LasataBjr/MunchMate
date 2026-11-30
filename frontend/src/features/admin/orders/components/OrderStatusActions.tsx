import type { AdminOrder, OrderStatus } from "../types/order.types";

interface Props {
  order: AdminOrder;
  loading: boolean;
  onStatusChange: (status: OrderStatus) => void;
}

export default function OrderStatusActions({
  order,
  loading,
  onStatusChange,
}: Props) {
  const buttonClass =
    "rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50";

  const canCancel =
    (order.status === "confirmed" || order.status === "processing") &&
    order.payment_status === "unpaid";

  return (
    <div className="flex flex-wrap gap-2">
      {order.status === "confirmed" && (
        <button
          disabled={loading}
          onClick={() => onStatusChange("processing")}
          className={`${buttonClass} bg-blue-600 hover:bg-blue-700`}
        >
          Start processing
        </button>
      )}

      {order.status === "processing" && (
        <button
          disabled={loading || order.fulfillment_status !== "delivered"}
          onClick={() => onStatusChange("completed")}
          title={
            order.fulfillment_status !== "delivered"
              ? "Order must be fully delivered before completion"
              : ""
          }
          className={`${buttonClass} bg-green-600 hover:bg-green-700`}
        >
          Mark completed
        </button>
      )}

      {canCancel && (
        <button
          disabled={loading}
          onClick={() => {
            const confirmed = window.confirm(
              "Are you sure you want to cancel this order?"
            );

            if (confirmed) onStatusChange("cancelled");
          }}
          className={`${buttonClass} bg-red-600 hover:bg-red-700`}
        >
          Cancel order
        </button>
      )}

      {order.status === "completed" && (
        <p className="text-sm font-medium text-green-600">
          This order is completed.
        </p>
      )}

      {order.status === "cancelled" && (
        <p className="text-sm font-medium text-red-600">
          This order has been cancelled.
        </p>
      )}
    </div>
  );
}