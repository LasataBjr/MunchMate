import { api } from "../../lib/api";
import type {
  CustomerProfileResponse,
  CustomerProfile,  
} from "../../features/customer/profile/types/profile.types";
import type {
  AdminCustomersResponse,
  AdminCustomerDetailsResponse,
} from "../../features/admin/customers/types/customer.types";

export async function getMyProfile() {
  const response = await api.get<CustomerProfileResponse>("/customers/me");

  return response.data;
}

export async function updateMyProfile(data: {
  name: string;
  email: string;
  phone: string;
  company_name: string | null;
}) {
  const response = await api.patch<{
    success: boolean;
    message: string;
    customer: CustomerProfile;
  }>("/customers/me", data);

  return response.data;
}

export async function getAdminCustomers() {
  const response = await api.get<AdminCustomersResponse>(
    "/customers/admin"
  );

  return response.data;
}

export async function getAdminCustomerById(id: number) {
  const response = await api.get<AdminCustomerDetailsResponse>(
    `/customers/admin/${id}`
  );

  return response.data;
}