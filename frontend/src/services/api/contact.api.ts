
import { api } from "../../lib/api";

export type ContactMessageStatus =
  | "new"
  | "read"
  | "replied"
  | "archived";

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  message: string;
  status: ContactMessageStatus;
  email_status: "pending" | "sent" | "failed" | "not_configured";
  email_error?: string | null;
  created_at: string;
  updated_at?: string;
}

export async function getContactMessages(status?: ContactMessageStatus) {
  const response = await api.get("/contact/admin", {
    params: status ? { status } : {},
  });

  return response.data.contactMessages as ContactMessage[];
}

export async function getContactMessageById(id: number) {
  const response = await api.get(`/contact/admin/${id}`);

  return response.data.contactMessage as ContactMessage;
}

export async function updateContactMessageStatus(
  id: number,
  status: ContactMessageStatus,
) {
  const response = await api.patch(`/contact/admin/${id}/status`, {
    status,
  });

  return response.data.contactMessage as ContactMessage;
}
