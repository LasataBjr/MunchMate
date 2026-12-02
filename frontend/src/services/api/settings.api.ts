
import { api } from "../../lib/api";
import type {
  SettingsResponse,
  UpdateSettingsPayload,
  UpdateSettingsResponse,
} from "../../features/admin/settings/types/settings.types";

export async function getSettings() {
  const response = await api.get<SettingsResponse>("/settings");
  return response.data;
}

export async function updateSettings(input: UpdateSettingsPayload) {
  const response = await api.put<UpdateSettingsResponse>(
    "/settings",
    input
  );

  return response.data;
}
