import { NextResponse } from "next/server";

import { connectDB } from "@/lib/mongodb";
import PushSubscription from "@/models/PushSubscription";

import { authorizePushRequest } from "@/lib/push/authorizePushRequest";

import { pushSubscriptionSchema } from "@/validations/push";

/* ========================================= */
/* POST - REGISTER PUSH SUBSCRIPTION         */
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
          message: "No estás autorizado para activar notificaciones.",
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

    const validation = pushSubscriptionSchema.safeParse(body);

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

    const data = validation.data;

    /* ===================================== */
    /* CHECK EXPIRATION                      */
    /* ===================================== */

    if (data.expirationTime !== null && data.expirationTime <= Date.now()) {
      return NextResponse.json(
        {
          success: false,
          message: "La suscripción está vencida.",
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
    /* CREATE OR UPDATE SUBSCRIPTION         */
    /* ===================================== */

    await PushSubscription.findOneAndUpdate(
      {
        endpoint: data.endpoint,
      },
      {
        $set: {
          expirationTime: data.expirationTime,
          keys: data.keys,
          active: true,
          lastUsedAt: new Date(),
        },

        $setOnInsert: {
          endpoint: data.endpoint,
        },
      },
      {
        upsert: true,
        returnDocument: "after",
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    );

    /* ===================================== */
    /* RESPONSE                              */
    /* ===================================== */

    return NextResponse.json(
      {
        success: true,
        message: "Notificaciones Push activadas correctamente.",
      },
      {
        status: 200,
      },
    );
  } catch {
    console.error("[PUSH SUBSCRIBE] Error registrando suscripción.");

    return NextResponse.json(
      {
        success: false,
        message: "No se pudo registrar la suscripción.",
      },
      {
        status: 500,
      },
    );
  }
}
