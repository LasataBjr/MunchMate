
import { api } from "../../lib/api";

import type {
  AdminDashboardResponse,
} from "../../features/admin/dashboard/types/dashboard.types";

export async function getAdminDashboard() {
  const response = await api.get<AdminDashboardResponse>(
    "/dashboard/admin"
  );

  return response.data;
}
