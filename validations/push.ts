import { z } from "zod";

/* ========================================= */
/* ALLOWED PUSH PROVIDERS                    */
/* ========================================= */

const ALLOWED_PUSH_HOSTS = new Set([
  "fcm.googleapis.com",
  "android.googleapis.com",
  "updates.push.services.mozilla.com",
  "web.push.apple.com",
]);

const ALLOWED_PUSH_DOMAINS = [".push.apple.com", ".notify.windows.com"];

/* ========================================= */
/* ENDPOINT VALIDATION                       */
/* ========================================= */

export function isAllowedPushEndpoint(endpoint: string): boolean {
  try {
    const url = new URL(endpoint);

    if (url.protocol !== "https:") {
      return false;
    }

    if (url.username || url.password || url.hash || url.port) {
      return false;
    }

    const hostname = url.hostname.toLowerCase();

    return (
      ALLOWED_PUSH_HOSTS.has(hostname) ||
      ALLOWED_PUSH_DOMAINS.some((domain) => hostname.endsWith(domain))
    );
  } catch {
    return false;
  }
}

export const pushEndpointSchema = z
  .string()
  .trim()
  .min(1)
  .max(2048)
  .refine(isAllowedPushEndpoint, {
    message: "El proveedor de notificaciones no es válido.",
  });

/* ========================================= */
/* SUBSCRIPTION KEYS                         */
/* ========================================= */

const pushSubscriptionKeysSchema = z.strictObject({
  p256dh: z
    .string()
    .length(87)
    .regex(/^[A-Za-z0-9_-]+$/, {
      message: "La clave p256dh no es válida.",
    }),

  auth: z
    .string()
    .length(22)
    .regex(/^[A-Za-z0-9_-]+$/, {
      message: "La clave auth no es válida.",
    }),
});

/* ========================================= */
/* SUBSCRIBE                                 */
/* ========================================= */

export const pushSubscriptionSchema = z.strictObject({
  endpoint: pushEndpointSchema,

  expirationTime: z.number().finite().nonnegative().nullable().default(null),

  keys: pushSubscriptionKeysSchema,
});

/* ========================================= */
/* UNSUBSCRIBE                               */
/* ========================================= */

export const pushUnsubscribeSchema = z.strictObject({
  endpoint: pushEndpointSchema,
});

/* ========================================= */
/* TEST NOTIFICATION                         */
/* ========================================= */

export const pushTestSchema = z.strictObject({
  endpoint: pushEndpointSchema,
});

/* ========================================= */
/* TYPES                                     */
/* ========================================= */

export type PushSubscribeInput = z.infer<typeof pushSubscriptionSchema>;

export type PushUnsubscribeInput = z.infer<typeof pushUnsubscribeSchema>;

export type PushTestInput = z.infer<typeof pushTestSchema>;
