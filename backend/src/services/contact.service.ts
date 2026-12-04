import { db } from "../database/connection.js";

export type ContactMessageStatus = "new" | "read" | "replied" | "archived";
export type ContactEmailStatus = "pending" | "sent" | "failed" | "not_configured";

export type ContactMessage = {
  id: number;
  name: string;
  email: string;
  message: string;
  status: ContactMessageStatus;
  email_status: ContactEmailStatus;
  email_error: string | null;
  created_at: string;
  updated_at: string;
};

type NewContactMessage = Pick<ContactMessage, "name" | "email" | "message">;

export function createContactMessage(input: NewContactMessage): ContactMessage | undefined {
  const result = db.prepare(`
    INSERT INTO contact_messages (name, email, message)
    VALUES (@name, @email, @message)
  `).run(input);

  return db.prepare(`
    SELECT id, name, email, message, status, email_status, email_error,
           created_at, updated_at
    FROM contact_messages WHERE id = ?
  `).get(result.lastInsertRowid) as ContactMessage | undefined;
}

export function updateContactEmailStatus(
  id: number,
  status: Exclude<ContactEmailStatus, "pending">,
  emailError: string | null,
) {
  return db.prepare(`
    UPDATE contact_messages
    SET email_status = ?, email_error = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(status, emailError, id);
}

export function getAllContactMessages(status?: ContactMessageStatus): ContactMessage[] {
  const query = `
    SELECT id, name, email, message, status, email_status, email_error,
           created_at, updated_at
    FROM contact_messages
    ${status ? "WHERE status = ?" : ""}
    ORDER BY created_at DESC, id DESC
  `;

  return (status
    ? db.prepare(query).all(status)
    : db.prepare(query).all()) as ContactMessage[];
}

export function getContactMessageById(id: number): ContactMessage | undefined {
  return db.prepare(`
    SELECT id, name, email, message, status, email_status, email_error,
           created_at, updated_at
    FROM contact_messages WHERE id = ?
  `).get(id) as ContactMessage | undefined;
}

export function updateContactMessageStatus(id: number, status: ContactMessageStatus) {
  return db.prepare(`
    UPDATE contact_messages
    SET status = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(status, id);
}
