// This file will read the private JSON key and initialize Firebase Admin

import { initializeApp, getApps, cert, type ServiceAccount } from "firebase-admin/app";
import { env } from "./env.js";
import path from "node:path";
import { readFileSync, existsSync } from "node:fs";

let firebaseAdminApp = getApps().length ? getApps()[0] : null;

if (!firebaseAdminApp && env.FIREBASE_SERVICE_ACCOUNT_PATH) {
  const serviceAccountPath = path.resolve(
    process.cwd(),
    env.FIREBASE_SERVICE_ACCOUNT_PATH
  );

  if (!existsSync(serviceAccountPath)) {
    throw new Error(
      `Firebase service account file not found: ${serviceAccountPath}`
    );
  }

  const serviceAccount = JSON.parse(
    readFileSync(serviceAccountPath, "utf-8")
  ) as ServiceAccount;

  firebaseAdminApp = initializeApp({
    credential: cert(serviceAccount),
  });

  console.log("Firebase Admin initialized successfully.");
} else if (!firebaseAdminApp) {
  console.warn(
    "Firebase Admin is not configured. Push notifications are disabled."
  );
}

export { firebaseAdminApp };
