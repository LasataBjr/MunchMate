
import { api } from "../../lib/api";

import type {
  InstallationsResponse,
  InstallationDetailsResponse,
  CreateInstallationPayload,
  CreateInstallationResponse,
  AssignInstallationItemsPayload,
  UpdateInstallationSchedulePayload,
  InstallationMutationResponse,
} from "../../features/admin/installations/types/installation.types";

export async function getAdminInstallations() {
  const response = await api.get<InstallationsResponse>(
    "/installations"
  );

  return response.data;
}

export async function getAdminInstallationById(id: number) {
  const response = await api.get<InstallationDetailsResponse>(
    `/installations/${id}`
  );

  return response.data;
}

export async function createInstallation(
  input: CreateInstallationPayload
) {
  const response = await api.post<CreateInstallationResponse>(
    "/installations",
    input
  );

  return response.data;
}

export async function assignInstallationItems(
  installationId: number,
  input: AssignInstallationItemsPayload
) {
  const response = await api.post<InstallationMutationResponse>(
    `/installations/${installationId}/items`,
    input
  );

  return response.data;
}

export async function updateInstallationSchedule(
  installationId: number,
  input: UpdateInstallationSchedulePayload
) {
  const response = await api.patch<InstallationMutationResponse>(
    `/installations/${installationId}/schedule`,
    input
  );

  return response.data;
}

export async function startInstallation(installationId: number) {
  const response = await api.patch<InstallationMutationResponse>(
    `/installations/${installationId}/start`
  );

  return response.data;
}

export async function completeInstallation(installationId: number) {
  const response = await api.patch<InstallationMutationResponse>(
    `/installations/${installationId}/complete`
  );

  return response.data;
}
