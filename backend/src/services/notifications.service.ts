
import { db } from "../database/connection.js";
import { firebaseAdminApp } from "../config/firebaseAdmin.js";
import { getMessaging } from "firebase-admin/messaging";

interface RegisterNotificationTokenInput {
  userId: number;
  token: string;
}

interface AdminNotificationResult {
  status: "sent" | "no_admin_devices" | "disabled";
  successCount: number;
  failureCount: number;
}

export function registerNotificationToken({
  userId,
  token,
}: RegisterNotificationTokenInput) {
  const statement = db.prepare(`
    INSERT INTO notification_tokens (
      user_id,
      token,
      platform,
      is_active,
      last_seen_at,
      created_at,
      updated_at
    )
    VALUES (?, ?, 'web', 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    ON CONFLICT(token) DO UPDATE SET
      platform = 'web',
      is_active = 1,
      last_seen_at = CURRENT_TIMESTAMP,
      updated_at = CURRENT_TIMESTAMP
    WHERE notification_tokens.user_id = excluded.user_id
  `);

  return statement.run(userId, token);
}

export function unregisterNotificationToken({
  userId,
  token,
}: RegisterNotificationTokenInput) {
  const statement = db.prepare(`
    UPDATE notification_tokens
    SET
      is_active = 0,
      updated_at = CURRENT_TIMESTAMP
    WHERE user_id = ?
      AND token = ?
  `);

  return statement.run(userId, token);
}

export async function sendAdminNotification(
  title: string,
  body: string,
  data: Record<string, string> = {}
): Promise<AdminNotificationResult> {
  // Check that Firebase Admin is initialized.
  if (!firebaseAdminApp) {
    return {
      status: "disabled",
      successCount: 0,
      failureCount: 0,
    };
  }

  // Find active notification devices belonging to Admin users.
  const adminTokens = db.prepare(`
    SELECT nt.token
    FROM notification_tokens nt
    JOIN users u ON u.id = nt.user_id
    JOIN roles r ON r.id = u.role_id
    WHERE nt.is_active = 1
      AND r.name = 'Admin'
      AND u.is_active = 1
  `).all() as { token: string }[];

  if (adminTokens.length === 0) {
    return {
      status: "no_admin_devices",
      successCount: 0,
      failureCount: 0,
    };
  }

  const messaging = getMessaging(firebaseAdminApp);

  let successCount = 0;
  let failureCount = 0;

  // Firebase allows a maximum of 500 tokens per multicast request.
  const chunkSize = 500;

  for (let i = 0; i < adminTokens.length; i += chunkSize) {
    const chunk = adminTokens.slice(i, i + chunkSize);
    const tokens = chunk.map((item) => item.token);

    const response = await messaging.sendEachForMulticast({
      tokens,
      notification: {
        title,
        body,
      },
      data,
      webpush: {
        notification: {
          icon: "/favicon.ico",
        },
      },
    });

    successCount += response.successCount;
    failureCount += response.failureCount;

    // Deactivate tokens Firebase confirms are invalid or expired.
    const deactivateToken = db.prepare(`
      UPDATE notification_tokens
      SET is_active = 0,
          updated_at = CURRENT_TIMESTAMP
      WHERE token = ?
    `);

    response.responses.forEach((result, index) => {
      const errorCode = result.error?.code;

      if (
        errorCode === "messaging/registration-token-not-registered" ||
        errorCode === "messaging/invalid-registration-token"
      ) {
        deactivateToken.run(tokens[index]);
      }
    });
  }

  return {
    status: "sent",
    successCount,
    failureCount,
  };
}
