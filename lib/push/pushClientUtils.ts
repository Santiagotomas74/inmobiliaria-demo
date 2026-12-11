import type { PushSubscriptionData } from "@/types/push";

/* ========================================= */
/* BROWSER SUPPORT                           */
/* ========================================= */

export function isWebPushSupported(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  return (
    window.isSecureContext &&
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window
  );
}

/* ========================================= */
/* CONVERT VAPID PUBLIC KEY                  */
/* ========================================= */

export function urlBase64ToUint8Array(
  base64String: string,
): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);

  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");

  const rawData = window.atob(base64);

  const outputArray = new Uint8Array(rawData.length);

  for (let index = 0; index < rawData.length; index++) {
    outputArray[index] = rawData.charCodeAt(index);
  }

  return outputArray;
}

/* ========================================= */
/* GET VAPID PUBLIC KEY                      */
/* ========================================= */

export function getVapidPublicKey() {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim();

  if (!publicKey) {
    throw new Error("La clave pública VAPID no está configurada.");
  }

  return urlBase64ToUint8Array(publicKey);
}

/* ========================================= */
/* REGISTER SERVICE WORKER                   */
/* ========================================= */

export async function registerPushServiceWorker(): Promise<ServiceWorkerRegistration> {
  if (!isWebPushSupported()) {
    throw new Error("Este navegador no admite notificaciones Push.");
  }

  await navigator.serviceWorker.register("/sw.js", {
    scope: "/",
    updateViaCache: "none",
  });

  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  try {
    return await Promise.race([
      navigator.serviceWorker.ready,

      new Promise<never>((_, reject) => {
        timeoutId = setTimeout(() => {
          reject(new Error("El Service Worker no pudo activarse."));
        }, 15000);
      }),
    ]);
  } finally {
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId);
    }
  }
}

/* ========================================= */
/* SERIALIZE SUBSCRIPTION                    */
/* ========================================= */

export function serializePushSubscription(
  subscription: PushSubscription,
): PushSubscriptionData {
  const data = subscription.toJSON();

  const p256dh = data.keys?.p256dh;
  const auth = data.keys?.auth;

  if (!data.endpoint || !p256dh || !auth) {
    throw new Error("No se pudo obtener la suscripción del navegador.");
  }

  return {
    endpoint: data.endpoint,

    expirationTime: data.expirationTime ?? null,

    keys: {
      p256dh,
      auth,
    },
  };
}

/* ========================================= */
/* DETECT IOS                                */
/* ========================================= */

export function isIOSDevice(): boolean {
  if (typeof navigator === "undefined") {
    return false;
  }

  return (
    /iPad|iPhone|iPod/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

/* ========================================= */
/* DETECT STANDALONE MODE                    */
/* ========================================= */

export function isStandaloneMode(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  const iosNavigator = navigator as Navigator & {
    standalone?: boolean;
  };

  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    iosNavigator.standalone === true
  );
}
