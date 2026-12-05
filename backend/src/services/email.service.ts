import nodemailer from "nodemailer";
import { env } from "../config/env.js";

type ContactNotification = {
  id: number;
  name: string;
  email: string;
  message: string;
};

type NotificationResult =
  | { status: "sent" }
  | { status: "not_configured" }
  | { status: "failed"; error: string };

export async function sendContactNotification(
  contact: ContactNotification,
): Promise<NotificationResult> {
  const recipient = env.CONTACT_NOTIFICATION_EMAIL ?? env.SMTP_USER;

  if (!env.SMTP_USER || !env.SMTP_PASS || !recipient) {
    return { status: "not_configured" };
  }

  try {
    const transport = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    });

    await transport.sendMail({
      from: env.SMTP_USER,
      to: recipient,
      replyTo: contact.email,
      subject: `MunchMate contact message #${contact.id}`,
      text: `From: ${contact.name} <${contact.email}>\n\n${contact.message}`,
    });

    return { status: "sent" };
  } catch {
    return { status: "failed", error: "Email notification could not be sent." };
  }
}
