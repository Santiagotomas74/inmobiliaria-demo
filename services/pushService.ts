import type {
  PushActionResponse,
  PushSubscriptionData,
  PushTestResponse,
} from "@/types/push";

/* ========================================= */
/* CONFIGURATION                             */
/* ========================================= */

const BASE_URL = "/api/push";

/* ========================================= */
/* API ERROR                                 */
/* ========================================= */

export class PushServiceError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);

    this.name = "PushServiceError";
    this.status = status;
  }
}

/* ========================================= */
/* GENERIC REQUEST                           */
/* ========================================= */

async function pushRequest<T extends PushActionResponse>(
  path: string,
  body: unknown,
  secret: string,
): Promise<T> {
  const authorization = secret.trim();

  if (!authorization) {
    throw new PushServiceError("Ingresá la clave de autorización.", 401);
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    method: "POST",

    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${authorization}`,
    },

    body: JSON.stringify(body),

    cache: "no-store",
  });

  const data = (await response.json().catch(() => null)) as T | null;

  if (!response.ok || !data || !data.success) {
    throw new PushServiceError(
      data?.message || "No se pudo completar la operación.",
      response.status,
    );
  }

  return data;
}

/* ========================================= */
/* REGISTER SUBSCRIPTION                     */
/* ========================================= */

export async function registerPushSubscription(
  subscription: PushSubscriptionData,
  secret: string,
): Promise<PushActionResponse> {
  return pushRequest<PushActionResponse>("/subscribe", subscription, secret);
}

/* ========================================= */
/* REMOVE SUBSCRIPTION                       */
/* ========================================= */

export async function removePushSubscription(
  endpoint: string,
  secret: string,
): Promise<PushActionResponse> {
  return pushRequest<PushActionResponse>(
    "/unsubscribe",
    {
      endpoint,
    },
    secret,
  );
}

/* ========================================= */
/* SEND TEST NOTIFICATION                    */
/* ========================================= */

export async function sendPushTest(
  endpoint: string,
  secret: string,
): Promise<PushTestResponse> {
  return pushRequest<PushTestResponse>(
    "/test",
    {
      endpoint,
    },
    secret,
  );
}
