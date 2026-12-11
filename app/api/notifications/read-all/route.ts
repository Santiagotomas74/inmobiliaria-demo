import { NextResponse } from "next/server";

import { connectDB } from "@/lib/mongodb";

import Notification from "@/models/Notification";

/* ========================================= */
/* MARCAR TODAS COMO LEÍDAS                  */
/* ========================================= */

export async function PATCH() {
  try {
    await connectDB();

    const result = await Notification.updateMany(
      {
        isRead: false,

        deletedAt: null,
      },
      {
        $set: {
          isRead: true,

          readAt: new Date(),
        },
      },
    );

    return NextResponse.json({
      success: true,

      message: "Todas las notificaciones fueron marcadas como leídas",

      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    console.error(
      "Error al marcar notificaciones como leídas:",
      error instanceof Error ? error.name : "UnknownError",
    );

    return NextResponse.json(
      {
        success: false,

        message: "No se pudieron actualizar las notificaciones",
      },
      {
        status: 500,
      },
    );
  }
}
