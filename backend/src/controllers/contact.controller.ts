
import type { Request, Response } from "express";

import {
  createContactMessage,
  updateContactEmailStatus,
  getAllContactMessages,
  getContactMessageById,
  updateContactMessageStatus,
  type ContactMessageStatus,
} from "../services/contact.service.js";

import { sendContactNotification } from "../services/email.service.js";
import { sendAdminNotification } from "../services/notifications.service.js";
import { createContactMessageSchema } from "../validators/contact.validator.js";

const contactStatuses = [
  "new",
  "read",
  "replied",
  "archived",
] as const;

function getValidMessageId(value: string | string[]): number | null {
  if (typeof value !== "string") {
    return null;
  }

  const id = Number(value);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return null;
  }

  return id;
}

export async function createContactMessageController(
  req: Request,
  res: Response,
) {
  try {
    const validation = createContactMessageSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid contact message data",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    // Save the message first.
    const { name, email } = res.locals.authUser as {
      name: string;
      email: string;
    };

    const contactMessage = createContactMessage({
      name,
      email,
      message: validation.data.message,
    });

    if (!contactMessage) {
      return res.status(500).json({
        success: false,
        message: "Failed to save your message. Please try again.",
      });
    }

    // Attempt to send the email notification.
    const emailResult = await sendContactNotification({
      id: contactMessage.id,
      name: contactMessage.name,
      email: contactMessage.email,
      message: contactMessage.message,
    });

    // Record the email delivery result.
    try {
      updateContactEmailStatus(
        contactMessage.id,
        emailResult.status,
        emailResult.status === "failed" ? emailResult.error : null,
      );
    } catch (error) {
      // The message is already saved, so don't fail the visitor's submission.
      console.error("Failed to update contact email status:", error);
    }

    // Attempt to send a browser push notification to Admin devices.
    try {
      const pushResult = await sendAdminNotification(
        "New contact message",
        `${contactMessage.name} sent a new contact message.`,
        {
          type: "contact_message",
          contactMessageId: String(contactMessage.id),
        },
      );

      console.log("Contact push notification result:", {
        status: pushResult.status,
        successCount: pushResult.successCount,
        failureCount: pushResult.failureCount,
      });
    } catch (error) {
      // Push delivery failure must not affect the visitor's submission.
      console.error("Failed to send contact push notification:", error);
    }

    // Confirm that the visitor's message was received.
    return res.status(201).json({
      success: true,
      message: "Your message has been received successfully.",
      contactMessage: {
        id: contactMessage.id,
        name: contactMessage.name,
        email: contactMessage.email,
        status: contactMessage.status,
        email_status: emailResult.status,
        created_at: contactMessage.created_at,
      },
    });
  } catch (error) {
    console.error("Create contact message error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit your message. Please try again.",
    });
  }
}

// GET /api/contact/admin
export function getAllContactMessagesController(
  req: Request,
  res: Response,
) {
  try {
    const requestedStatus = req.query.status;

    let status: ContactMessageStatus | undefined;

    if (requestedStatus !== undefined) {
      if (
        typeof requestedStatus !== "string" ||
        !contactStatuses.includes(
          requestedStatus as ContactMessageStatus,
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid contact message status",
        });
      }

      status = requestedStatus as ContactMessageStatus;
    }

    const contactMessages = getAllContactMessages(status);

    return res.status(200).json({
      success: true,
      count: contactMessages.length,
      contactMessages,
    });
  } catch (error) {
    console.error("Get contact messages error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve contact messages",
    });
  }
}

// GET /api/contact/admin/:id
export function getContactMessageByIdController(
  req: Request,
  res: Response,
) {
  try {
    const id = getValidMessageId(req.params.id);

    if (id === null) {
      return res.status(400).json({
        success: false,
        message: "Invalid contact message ID",
      });
    }

    const contactMessage = getContactMessageById(id);

    if (!contactMessage) {
      return res.status(404).json({
        success: false,
        message: "Contact message not found",
      });
    }

    return res.status(200).json({
      success: true,
      contactMessage,
    });
  } catch (error) {
    console.error("Get contact message details error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve contact message",
    });
  }
}

// PATCH /api/contact/admin/:id/status
export function updateContactMessageStatusController(
  req: Request,
  res: Response,
) {
  try {
    const id = getValidMessageId(req.params.id);

    if (id === null) {
      return res.status(400).json({
        success: false,
        message: "Invalid contact message ID",
      });
    }

    const requestedStatus = req.body?.status;

    if (
      typeof requestedStatus !== "string" ||
      !contactStatuses.includes(
        requestedStatus as ContactMessageStatus,
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid contact message status is required",
        allowedStatuses: contactStatuses,
      });
    }

    const existingMessage = getContactMessageById(id);

    if (!existingMessage) {
      return res.status(404).json({
        success: false,
        message: "Contact message not found",
      });
    }

    const updateResult = updateContactMessageStatus(
      id,
      requestedStatus as ContactMessageStatus,
    );

    if (updateResult.changes === 0) {
      return res.status(404).json({
        success: false,
        message: "Contact message not found",
      });
    }

    const updatedMessage = getContactMessageById(id);

    return res.status(200).json({
      success: true,
      message: "Contact message status updated successfully",
      contactMessage: updatedMessage,
    });
  } catch (error) {
    console.error("Update contact message status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update contact message status",
    });
  }
}
