
import Input from "../../../../components/ui/Input";
import type { BusinessInformation } from "../types/settings.types";

type BusinessInformationFormProps = {
  value: BusinessInformation;
  onChange: (
    field: keyof BusinessInformation,
    value: string
  ) => void;
};

function BusinessInformationForm({
  value,
  onChange,
}: BusinessInformationFormProps) {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      <Input
        label="Business name"
        value={value.business_name}
        onChange={(event) =>
          onChange("business_name", event.target.value)
        }
        placeholder="GRAB 24 VENDINGS"
        required
        maxLength={150}
      />

      <Input
        label="Business email"
        type="email"
        value={value.business_email}
        onChange={(event) =>
          onChange("business_email", event.target.value)
        }
        placeholder="business@example.com"
        maxLength={254}
      />

      <Input
        label="Business phone"
        type="tel"
        value={value.business_phone}
        onChange={(event) =>
          onChange("business_phone", event.target.value)
        }
        placeholder="+977 98XXXXXXXX"
        maxLength={30}
      />

      <Input
        label="Business address"
        value={value.business_address}
        onChange={(event) =>
          onChange("business_address", event.target.value)
        }
        placeholder="Enter your business address"
        maxLength={500}
      />
    </div>
  );
}

export default BusinessInformationForm;
