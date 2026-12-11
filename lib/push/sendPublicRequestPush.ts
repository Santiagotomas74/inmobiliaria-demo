import "server-only";

import { sendPushNotification } from "@/lib/push/sendPushNotification";

import type { PushNotificationPayload } from "@/types/push";

/* ========================================= */
/* TYPES                                     */
/* ========================================= */

type PublicRequestType = "contact" | "valuation";

interface PublicRequestPushInput {
  type: PublicRequestType;
  entityId: string;
}

/* ========================================= */
/* SEND PUBLIC REQUEST PUSH                  */
/* ========================================= */

export async function sendPublicRequestPush({
  type,
  entityId,
}: PublicRequestPushInput): Promise<void> {
  try {
    /* ===================================== */
    /* BUILD NOTIFICATION                    */
    /* ===================================== */

    const notification: PushNotificationPayload =
      type === "contact"
        ? {
            type: "new_contact",

            title: "Nueva consulta recibida",

            body: "Un cliente realizó una nueva consulta desde el sitio web. Ingresá al panel para ver los detalles.",

            url: `/admin/consultas?id=${entityId}`,

            tag: `contact-${entityId}`,
          }
        : {
            type: "new_valuation",

            title: "Nueva solicitud de tasación",

            body: "Recibiste una nueva solicitud de tasación. Ingresá al panel para consultar los detalles.",

            url: `/admin/tasaciones?id=${entityId}`,

            tag: `valuation-${entityId}`,
          };

    /* ===================================== */
    /* SEND NOTIFICATION                     */
    /* ===================================== */

    const result = await sendPushNotification(notification);

    /* ===================================== */
    /* LOG RESULT                            */
    /* ===================================== */

    console.info("[WEB PUSH] Resultado del envío:", {
      type,
      entityId,
      total: result.total,
      sent: result.sent,
      failed: result.failed,
      removed: result.removed,
    });
  } catch (error) {
    /* ===================================== */
    /* HANDLE ERROR                          */
    /* ===================================== */

    console.error("[WEB PUSH] Error en notificación automática:", {
      type,
      entityId,
      error: error instanceof Error ? error.name : "UnknownError",
    });
  }
}
