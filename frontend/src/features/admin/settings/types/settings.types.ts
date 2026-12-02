
export type SystemSettings = {
  business_name: string;
  business_email: string;
  business_phone: string;
  business_address: string;
  currency: "NPR" | "USD" | "INR";
  timezone: "Asia/Kathmandu" | "Asia/Kolkata" | "UTC";
  date_format: "DD/MM/YYYY" | "MM/DD/YYYY" | "YYYY-MM-DD";
};

export type UpdateSettingsPayload = SystemSettings;

export type SettingsResponse = {
  success: boolean;
  settings: SystemSettings;
};

export type UpdateSettingsResponse = {
  success: boolean;
  message: string;
  settings: SystemSettings;
};

export type BusinessInformation = Pick<
  SystemSettings,
  | "business_name"
  | "business_email"
  | "business_phone"
  | "business_address"
>;

export type SystemPreferences = Pick<
  SystemSettings,
  "currency" | "timezone" | "date_format"
>;
