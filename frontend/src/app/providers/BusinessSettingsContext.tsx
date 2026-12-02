import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { api } from "../../lib/api";

export interface BusinessInformation {
  business_name: string;
  business_email: string;
  business_phone: string;
  business_address: string;
}

interface PublicBusinessSettingsResponse {
  success: boolean;
  business: BusinessInformation;
}

interface BusinessSettingsContextType {
  business: BusinessInformation | null;
  loading: boolean;
  error: string | null;
  refreshBusiness: () => Promise<void>;
  updateBusiness: (information: BusinessInformation) => void;
}

const BusinessSettingsContext =
  createContext<BusinessSettingsContextType | undefined>(undefined);

interface BusinessSettingsProviderProps {
  children: ReactNode;
}

export function BusinessSettingsProvider({
  children,
}: BusinessSettingsProviderProps) {
  const [business, setBusiness] = useState<BusinessInformation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshBusiness = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.get<PublicBusinessSettingsResponse>(
        "/settings/public"
      );

      if (!response.data.success) {
        throw new Error("Unable to load business information");
      }

      setBusiness(response.data.business);
    } catch (error) {
      console.error("Failed to load business information:", error);
      setError("Unable to load business information.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Update the shared business information after a successful settings save.
  const updateBusiness = useCallback((information: BusinessInformation) => {
    setBusiness(information);
    setError(null);
  }, []);

  useEffect(() => {
    void refreshBusiness();
  }, [refreshBusiness]);

  return (
    <BusinessSettingsContext.Provider
      value={{
        business,
        loading,
        error,
        refreshBusiness,
        updateBusiness,
      }}
    >
      {children}
    </BusinessSettingsContext.Provider>
  );
}

export function useBusinessSettings() {
  const context = useContext(BusinessSettingsContext);

  if (!context) {
    throw new Error(
      "useBusinessSettings must be used inside BusinessSettingsProvider"
    );
  }

  return context;
}