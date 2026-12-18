import { createCipheriv, createDecipheriv, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { env } from "../config/env.js";
import { db } from "../database/connection.js";

function mfaKey() {
  if (!env.ADMIN_MFA_KEY) throw new Error("ADMIN_MFA_KEY must be configured for admin MFA");
  return Buffer.from(env.ADMIN_MFA_KEY, "hex");
}

export function newMfaSecret() {
  return randomBytes(20);
}

export function formatMfaSecret(secret: Buffer) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const bits = [...secret].map((byte) => byte.toString(2).padStart(8, "0")).join("");
  return (bits.match(/.{1,5}/g) ?? []).map((part) => alphabet[parseInt(part.padEnd(5, "0"), 2)]).join("");
}

function totpCode(secret: Buffer, step: number) {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(step));
  const digest = createHmac("sha1", secret).update(counter).digest();
  const offset = digest[digest.length - 1]! & 15;
  const code = (digest.readUInt32BE(offset) & 0x7fffffff) % 1_000_000;
  return Buffer.from(String(code).padStart(6, "0"));
}

export function matchingMfaStep(secret: Buffer, code: string, now = Date.now()) {
  if (!/^\d{6}$/.test(code)) return undefined;
  const current = Math.floor(now / 30_000);
  const codeBytes = Buffer.from(code);
  return [current, current - 1, current + 1].find((step) =>
    step >= 0 && timingSafeEqual(totpCode(secret, step), codeBytes));
}

export function adminMfaEnrollment(userId: number) {
  return db.prepare("SELECT encrypted_secret FROM admin_mfa WHERE user_id = ?").get(userId) as
    { encrypted_secret: string } | undefined;
}

export function verifyAdminMfa(userId: number, encryptedSecret: string, code: string) {
  const [nonce, tag, encrypted] = encryptedSecret.split(".").map((part) => Buffer.from(part, "base64url"));
  const decipher = createDecipheriv("aes-256-gcm", mfaKey(), nonce!);
  decipher.setAAD(Buffer.from(String(userId)));
  decipher.setAuthTag(tag!);
  const secret = Buffer.concat([decipher.update(encrypted!), decipher.final()]);
  const step = matchingMfaStep(secret, code);
  if (step === undefined) return false;

  // Only one request can consume a step, and a replaced secret cannot consume one.
  return db.prepare(`UPDATE admin_mfa SET last_used_step = ?
    WHERE user_id = ? AND encrypted_secret = ? AND last_used_step < ?`)
    .run(step, userId, encryptedSecret, step).changes === 1;
}

export function enrollAdminMfa(userId: number, secret: Buffer, usedStep: number) {
  const nonce = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", mfaKey(), nonce);
  cipher.setAAD(Buffer.from(String(userId)));
  const ciphertext = Buffer.concat([cipher.update(secret), cipher.final()]);
  const encrypted = [nonce, cipher.getAuthTag(), ciphertext].map((part) => part.toString("base64url")).join(".");

  db.transaction(() => {
    const result = db.prepare(`UPDATE users SET token_version = token_version + 1
      WHERE id = ? AND is_active = 1 AND role_id = (SELECT id FROM roles WHERE name = 'Admin')`).run(userId);
    if (!result.changes) throw new Error("The account is no longer an active admin");
    db.prepare(`INSERT INTO admin_mfa (user_id, encrypted_secret, last_used_step) VALUES (?, ?, ?)
      ON CONFLICT(user_id) DO UPDATE SET encrypted_secret = excluded.encrypted_secret,
      last_used_step = excluded.last_used_step`).run(userId, encrypted, usedStep);
  })();
}
