
import { getApp, getApps, initializeApp } from "firebase/app";
import {
  getMessaging,
  getToken,
  isSupported,
  type Messaging,
} from "firebase/messaging";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const firebaseApp = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

export async function getFirebaseMessaging(): Promise<Messaging | null> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return null;
  }

  const supported = await isSupported();

  if (!supported) {
    return null;
  }

  return getMessaging(firebaseApp);
}

export async function registerFirebaseServiceWorker(): Promise<ServiceWorkerRegistration> {
  if (!("serviceWorker" in navigator)) {
    throw new Error("Your browser does not support service workers.");
  }

  await navigator.serviceWorker.register(
    "/firebase-messaging-sw.js",
    { scope: "/" }
  );

  const registration = await navigator.serviceWorker.ready;

  if (!registration.active) {
    throw new Error("Firebase service worker is not active.");
  }

  return registration;
}


export function checkFirebaseConfiguration(): boolean {
  return Object.values(firebaseConfig).every(
    (value) => typeof value === "string" && value.length > 0
  );
}

// Requests browser permission and generates an FCM registration token.
export async function requestFCMToken(): Promise<string> {
  if (typeof window === "undefined" || !("Notification" in window)) {
    throw new Error("Your browser does not support notifications.");
  }

  if (!checkFirebaseConfiguration()) {
    throw new Error("Firebase configuration is incomplete.");
  }

  const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY;
  console.log("VAPID diagnostic:", {
    exists: Boolean(vapidKey),
    length: vapidKey?.length,
    validCharacters: vapidKey
        ? /^[A-Za-z0-9_-]+$/.test(vapidKey)
        : false,
   });

  if (!vapidKey) {
    throw new Error("Firebase VAPID key is missing.");
  }

  // Ask permission only when the user requests notifications.
  const permission = await Notification.requestPermission();

  if (permission !== "granted") {
    throw new Error("Notification permission was not granted.");
  }

  const messaging = await getFirebaseMessaging();

  if (!messaging) {
    throw new Error("Firebase messaging is not supported.");
  }

  // Register the background notification service worker.
  const serviceWorkerRegistration =
    await registerFirebaseServiceWorker();

  // Firebase generates the actual browser registration token.
  const token = await getToken(messaging, {
    vapidKey,
    serviceWorkerRegistration,
  });

  if (!token) {
    throw new Error("Firebase could not generate a registration token.");
  }

  return token;
}