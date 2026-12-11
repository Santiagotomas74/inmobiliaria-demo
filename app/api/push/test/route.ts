import { NextResponse } from "next/server";

import { authorizePushRequest } from "@/lib/push/authorizePushRequest";

import { sendPushNotification } from "@/lib/push/sendPushNotification";

import { pushTestSchema } from "@/validations/push";

/* ========================================= */
/* POST - SEND TEST NOTIFICATION             */
/* ========================================= */

export async function POST(request: Request) {
  try {
    /* ===================================== */
    /* AUTHORIZATION                         */
    /* ===================================== */

    if (!authorizePushRequest(request)) {
      return NextResponse.json(
        {
          success: false,
          message: "No estás autorizado.",
        },
        {
          status: 401,
        },
      );
    }

    /* ===================================== */
    /* VALIDATION                            */
    /* ===================================== */

    const body = await request.json().catch(() => null);

    const validation = pushTestSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            validation.error.issues[0]?.message ||
            "La suscripción no es válida.",
        },
        {
          status: 400,
        },
      );
    }

    /* ===================================== */
    /* SEND TEST NOTIFICATION                */
    /* ===================================== */

    const result = await sendPushNotification(
      {
        title: "Notificación de prueba",

        body: "Las notificaciones Push de la inmobiliaria están funcionando correctamente.",

        type: "test",

        url: "/admin/notificaciones",

        tag: "push-test",
      },
      {
        endpoint: validation.data.endpoint,
      },
    );

    /* ===================================== */
    /* SUBSCRIPTION NOT FOUND                */
    /* ===================================== */

    if (result.total === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Este dispositivo no está suscripto a las notificaciones.",
        },
        {
          status: 404,
        },
      );
    }

    /* ===================================== */
    /* EXPIRED SUBSCRIPTION                  */
    /* ===================================== */

    if (result.removed > 0) {
      return NextResponse.json(
        {
          success: false,
          message:
            "La suscripción ya no es válida. Volvé a activar las notificaciones.",
        },
        {
          status: 410,
        },
      );
    }

    /* ===================================== */
    /* SEND FAILED                           */
    /* ===================================== */

    if (result.sent === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "No se pudo enviar la notificación de prueba.",
        },
        {
          status: 502,
        },
      );
    }

    /* ===================================== */
    /* SUCCESS                               */
    /* ===================================== */

    return NextResponse.json(
      {
        success: true,
        message: "Notificación de prueba enviada correctamente.",
        data: result,
      },
      {
        status: 200,
      },
    );
  } catch {
    console.error("[PUSH TEST] Error enviando notificación.");

    return NextResponse.json(
      {
        success: false,
        message: "Ocurrió un error al enviar la notificación de prueba.",
      },
      {
        status: 500,
      },
    );
  }
}
