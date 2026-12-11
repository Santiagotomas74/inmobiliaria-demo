import "server-only";

import { connectDB } from "@/lib/mongodb";
import PushSubscription from "@/models/PushSubscription";

import { getWebPush } from "@/lib/push/webPush";
import { isAllowedPushEndpoint } from "@/validations/push";

import type {
  PushNotificationPayload,
  PushSendResult,
  PushSubscriptionData,
} from "@/types/push";

/* ========================================= */
/* CONFIGURATION                             */
/* ========================================= */

const PUSH_BATCH_SIZE = 10;
const PUSH_TIMEOUT = 8000;
const PUSH_TTL = 60 * 60 * 24;

/* ========================================= */
/* TYPES                                     */
/* ========================================= */

type Subscription = PushSubscriptionData & {
  _id: unknown;
};

type SendStatus = "sent" | "failed" | "removed";

interface SendPushOptions {
  endpoint?: string;
}

/* ========================================= */
/* ERROR STATUS                              */
/* ========================================= */

function getErrorStatus(error: unknown): number | undefined {
  if (
    typeof error === "object" &&
    error !== null &&
    "statusCode" in error &&
    typeof error.statusCode === "number"
  ) {
    return error.statusCode;
  }

  return undefined;
}

/* ========================================= */
/* REMOVE SUBSCRIPTION                       */
/* ========================================= */

async function removeSubscription(subscription: Subscription): Promise<void> {
  await PushSubscription.deleteOne({
    _id: subscription._id,
    endpoint: subscription.endpoint,
    "keys.p256dh": subscription.keys.p256dh,
    "keys.auth": subscription.keys.auth,
  });
}

/* ========================================= */
/* SEND SINGLE NOTIFICATION                  */
/* ========================================= */

async function sendToSubscription(
  subscription: Subscription,
  payload: string,
): Promise<SendStatus> {
  try {
    /* ===================================== */
    /* VALIDATE ENDPOINT                     */
    /* ===================================== */

    if (!isAllowedPushEndpoint(subscription.endpoint)) {
      await removeSubscription(subscription);

      return "removed";
    }

    /* ===================================== */
    /* CHECK EXPIRATION                      */
    /* ===================================== */

    if (
      subscription.expirationTime !== null &&
      subscription.expirationTime <= Date.now()
    ) {
      await removeSubscription(subscription);

      return "removed";
    }

    /* ===================================== */
    /* SEND WEB PUSH                         */
    /* ===================================== */

    const webPush = getWebPush();

    await webPush.sendNotification(
      {
        endpoint: subscription.endpoint,
        keys: {
          p256dh: subscription.keys.p256dh,
          auth: subscription.keys.auth,
        },
      },
      payload,
      {
        TTL: PUSH_TTL,
        urgency: "high",
        timeout: PUSH_TIMEOUT,
      },
    );

    /* ===================================== */
    /* UPDATE LAST USED                      */
    /* ===================================== */

    try {
      await PushSubscription.updateOne(
        {
          _id: subscription._id,
          endpoint: subscription.endpoint,
        },
        {
          $set: {
            lastUsedAt: new Date(),
          },
        },
      );
    } catch {
      console.error("[WEB PUSH] No se pudo actualizar lastUsedAt.");
    }

    return "sent";
  } catch (error) {
    const statusCode = getErrorStatus(error);

    /* ===================================== */
    /* EXPIRED OR INVALID SUBSCRIPTION       */
    /* ===================================== */

    if (statusCode === 404 || statusCode === 410) {
      await removeSubscription(subscription);

      return "removed";
    }

    /* ===================================== */
    /* TEMPORARY OR CONFIGURATION ERROR      */
    /* ===================================== */

    console.error("[WEB PUSH] Error enviando notificación.", {
      statusCode,
    });

    return "failed";
  }
}

/* ========================================= */
/* SEND PUSH NOTIFICATION                    */
/* ========================================= */

export async function sendPushNotification(
  notification: PushNotificationPayload,
  options: SendPushOptions = {},
): Promise<PushSendResult> {
  const result: PushSendResult = {
    total: 0,
    sent: 0,
    failed: 0,
    removed: 0,
  };

  await connectDB();

  /* ======================================= */
  /* FIND ACTIVE SUBSCRIPTIONS               */
  /* ======================================= */

  const subscriptions = await PushSubscription.find({
    active: true,

    ...(options.endpoint
      ? {
          endpoint: options.endpoint,
        }
      : {}),
  })
    .select("_id endpoint expirationTime keys")
    .lean();

  result.total = subscriptions.length;

  if (subscriptions.length === 0) {
    return result;
  }

  /* ======================================= */
  /* PREPARE PAYLOAD                         */
  /* ======================================= */

  const payload = JSON.stringify(notification);

  if (Buffer.byteLength(payload, "utf8") > 3000) {
    throw new Error(
      "El contenido de la notificación Push es demasiado grande.",
    );
  }

  /* ======================================= */
  /* SEND IN BATCHES                         */
  /* ======================================= */

  for (let index = 0; index < subscriptions.length; index += PUSH_BATCH_SIZE) {
    const batch = subscriptions.slice(index, index + PUSH_BATCH_SIZE);

    const responses = await Promise.allSettled(
      batch.map((subscription) => sendToSubscription(subscription, payload)),
    );

    for (const response of responses) {
      if (response.status === "rejected") {
        result.failed += 1;

        console.error("[WEB PUSH] Error procesando suscripción.");

        continue;
      }

      switch (response.value) {
        case "sent":
          result.sent += 1;
          break;

        case "failed":
          result.failed += 1;
          break;

        case "removed":
          result.removed += 1;
          break;
      }
    }
  }

  return result;
}
