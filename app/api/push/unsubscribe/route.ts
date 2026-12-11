import { NextResponse } from "next/server";

import { connectDB } from "@/lib/mongodb";
import PushSubscription from "@/models/PushSubscription";

import { authorizePushRequest } from "@/lib/push/authorizePushRequest";

import { pushUnsubscribeSchema } from "@/validations/push";

/* ========================================= */
/* POST - REMOVE PUSH SUBSCRIPTION           */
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

    const validation = pushUnsubscribeSchema.safeParse(body);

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
    /* DATABASE                              */
    /* ===================================== */

    await connectDB();

    /* ===================================== */
    /* REMOVE SUBSCRIPTION                   */
    /* ===================================== */

    await PushSubscription.deleteOne({
      endpoint: validation.data.endpoint,
    });

    /* ===================================== */
    /* RESPONSE                              */
    /* ===================================== */

    return NextResponse.json(
      {
        success: true,
        message: "Notificaciones Push desactivadas correctamente.",
      },
      {
        status: 200,
      },
    );
  } catch {
    console.error("[PUSH UNSUBSCRIBE] Error eliminando suscripción.");

    return NextResponse.json(
      {
        success: false,
        message: "No se pudo eliminar la suscripción.",
      },
      {
        status: 500,
      },
    );
  }
}
