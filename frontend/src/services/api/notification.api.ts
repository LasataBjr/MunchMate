import { api } from "../../lib/api";

export async function registerNotificationToken(token: string) {
  const response = await api.post("/notifications/register", {
    token,
  });

  return response.data;
}

export async function unregisterNotificationToken(token: string) {
  const response = await api.delete("/notifications/unregister", {
    data: { token },
  });

  return response.data;
}