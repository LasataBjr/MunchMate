import { createInterface } from "node:readline/promises";
import { db } from "../database/connection.js";
import { env } from "../config/env.js";
import { enrollAdminMfa, formatMfaSecret, matchingMfaStep, newMfaSecret } from "../services/admin-mfa.service.js";

const email = process.argv[2]?.trim().toLowerCase();
if (!email || !process.stdin.isTTY || !env.ADMIN_MFA_KEY) {
  throw new Error("Run interactively with an admin email and ADMIN_MFA_KEY configured.");
}

const admin = db.prepare(`SELECT users.id FROM users JOIN roles ON users.role_id = roles.id
  WHERE users.email = ? AND users.is_active = 1 AND roles.name = 'Admin'`).get(email) as { id: number } | undefined;
if (!admin) throw new Error("No active admin account matches that email.");

const terminal = createInterface({ input: process.stdin, output: process.stdout });
try {
  const secret = newMfaSecret();
  console.log(`Add a time-based account in your authenticator. Account: Grab24 (${email}).`);
  console.log(`Setup key: ${formatMfaSecret(secret)}`);
  const code = await terminal.question("Enter the 6-digit code from the authenticator to confirm: ");
  const step = matchingMfaStep(secret, code.trim());
  if (step === undefined) throw new Error("Code did not match. The account setup was not changed.");
  enrollAdminMfa(admin.id, secret, step);
  console.log("Admin MFA is active. Use the next code shown by the authenticator when signing in.");
} finally {
  terminal.close();
  db.close();
}
