
import { api } from "../../lib/api";

import type {
  StaffListResponse,
  StaffDetailsResponse,
  StaffRolesResponse,
  StaffMutationResponse,
  CreateStaffPayload,
  UpdateStaffPayload,
} from "../../features/admin/staff/types/staff.types";

export async function getAdminStaff() {
  const response = await api.get<StaffListResponse>("/staff");
  return response.data;
}

export async function getAdminStaffById(id: number) {
  const response = await api.get<StaffDetailsResponse>(`/staff/${id}`);
  return response.data;
}

export async function getStaffRoles() {
  const response = await api.get<StaffRolesResponse>("/staff/roles");
  return response.data;
}

export async function createStaff(input: CreateStaffPayload) {
  const response = await api.post<StaffMutationResponse>("/staff", input);
  return response.data;
}

export async function updateStaff(
  id: number,
  input: UpdateStaffPayload,
) {
  const response = await api.patch<StaffMutationResponse>(
    `/staff/${id}`,
    input,
  );
  return response.data;
}

export async function updateStaffStatus(
  id: number,
  is_active: boolean,
) {
  const response = await api.patch<StaffMutationResponse>(
    `/staff/${id}/status`,
    { is_active },
  );
  return response.data;
}
