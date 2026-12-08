
importScripts(
  "https://www.gstatic.com/firebasejs/13.4.0/firebase-app-compat.js"
);
importScripts(
  "https://www.gstatic.com/firebasejs/13.4.0/firebase-messaging-compat.js"
);

firebase.initializeApp({
  apiKey: "AIzaSyDSQvUB3AzY2krBV5PwYcwmNMCyZsnPqS0",
  authDomain: "grab24-fd9c1.firebaseapp.com",
  projectId: "grab24-fd9c1",
  storageBucket: "grab24-fd9c1.firebasestorage.app",
  messagingSenderId: "379487215604",
  appId: "1:379487215604:web:8bc9bbf75da3fc9656a3a1",
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const notificationTitle =
    payload.notification?.title || "MunchMate Notification";

  const notificationOptions = {
    body: payload.notification?.body || "You have a new notification.",
    icon: "/favicon.ico",
    data: payload.data || {},
  };

  self.registration.showNotification(
    notificationTitle,
    notificationOptions
  );
});
