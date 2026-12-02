

import Select from "../../../../components/ui/Select";
import type { SystemPreferences } from "../types/settings.types";

type SystemPreferencesFormProps = {
  value: SystemPreferences;
  onChange: (
    field: keyof SystemPreferences,
    value: string
  ) => void;
};

function SystemPreferencesForm({
  value,
  onChange,
}: SystemPreferencesFormProps) {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      <Select
        label="Currency"
        value={value.currency}
        onChange={(event) =>
          onChange("currency", event.target.value)
        }
        options={[
          { label: "Nepalese Rupee (NPR)", value: "NPR" },
          { label: "US Dollar (USD)", value: "USD" },
          { label: "Indian Rupee (INR)", value: "INR" },
        ]}
      />

      <Select
        label="Timezone"
        value={value.timezone}
        onChange={(event) =>
          onChange("timezone", event.target.value)
        }
        options={[
          { label: "Kathmandu (Asia/Kathmandu)", value: "Asia/Kathmandu" },
          { label: "Kolkata (Asia/Kolkata)", value: "Asia/Kolkata" },
          { label: "UTC", value: "UTC" },
        ]}
      />

      <Select
        label="Date format"
        value={value.date_format}
        onChange={(event) =>
          onChange("date_format", event.target.value)
        }
        options={[
          { label: "DD/MM/YYYY (01/12/2026)", value: "DD/MM/YYYY" },
          { label: "MM/DD/YYYY (12/01/2026)", value: "MM/DD/YYYY" },
          { label: "YYYY-MM-DD (2026-12-01)", value: "YYYY-MM-DD" },
        ]}
      />
    </div>
  );
}

export default SystemPreferencesForm;
