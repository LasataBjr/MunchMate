
import Input from "../../../../components/ui/Input";
import Select from "../../../../components/ui/Select";

interface Props {
  search: string;
  status: string;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: string) => void;
}

export default function DeliveryFilters({
  search,
  status,
  onSearchChange,
  onStatusChange,
}: Props) {
  return (
    <div className="grid gap-4 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900 md:grid-cols-2">
      <Input
        label="Search deliveries"
        placeholder="Delivery number, order number, city..."
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
      />

      <Select
        label="Delivery status"
        value={status}
        onChange={(event) => onStatusChange(event.target.value)}
        options={[
          { label: "All statuses", value: "all" },
          { label: "Pending", value: "pending" },
          { label: "Scheduled", value: "scheduled" },
          { label: "Dispatched", value: "dispatched" },
          { label: "Partially delivered", value: "partially_delivered" },
          { label: "Delivered", value: "delivered" },
          { label: "Cancelled", value: "cancelled" },
        ]}
      />
    </div>
  );
}
