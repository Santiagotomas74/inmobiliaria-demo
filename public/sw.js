/* ========================================= */
/* INSTALL                                   */
/* ========================================= */

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

/* ========================================= */
/* ACTIVATE                                  */
/* ========================================= */

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

/* ========================================= */
/* SAFE NOTIFICATION URL                     */
/* ========================================= */

function getSafeNotificationUrl(value) {
  const fallback = new URL("/admin/notificaciones", self.location.origin);

  try {
    const url = new URL(value || fallback.href, self.location.origin);

    if (url.origin !== self.location.origin) {
      return fallback.href;
    }

    if (url.pathname !== "/admin" && !url.pathname.startsWith("/admin/")) {
      return fallback.href;
    }

    return url.href;
  } catch {
    return fallback.href;
  }
}

/* ========================================= */
/* RECEIVE PUSH NOTIFICATION                 */
/* ========================================= */

self.addEventListener("push", (event) => {
  let payload = {};

  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = {};
  }

  if (!payload || typeof payload !== "object") {
    payload = {};
  }

  const title =
    typeof payload.title === "string" ? payload.title : "Inmobiliaria Demo";

  const body =
    typeof payload.body === "string"
      ? payload.body
      : "Tenés una nueva notificación.";

  const url = getSafeNotificationUrl(payload.url);

  const options = {
    body,

    icon: "/icon-192.png",

    badge: "/badge-96.png",

    tag: typeof payload.tag === "string" ? payload.tag : undefined,

    timestamp: Date.now(),

    data: {
      url,
      type: payload.type || "system",
    },
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

/* ========================================= */
/* NOTIFICATION CLICK                        */
/* ========================================= */

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const targetUrl = getSafeNotificationUrl(event.notification.data?.url);

  event.waitUntil(
    (async () => {
      const clients = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });

      /* ================================= */
      /* FOCUS EXISTING ADMIN WINDOW       */
      /* ================================= */

      for (const client of clients) {
        const clientUrl = new URL(client.url);

        if (
          clientUrl.origin === self.location.origin &&
          (clientUrl.pathname === "/admin" ||
            clientUrl.pathname.startsWith("/admin/"))
        ) {
          try {
            if (client.url !== targetUrl) {
              const navigatedClient = await client.navigate(targetUrl);

              if (navigatedClient) {
                return navigatedClient.focus();
              }

              continue;
            }

            return client.focus();
          } catch {
            continue;
          }
        }
      }

      /* ================================= */
      /* OPEN NEW ADMIN WINDOW             */
      /* ================================= */

      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })(),
  );
});
