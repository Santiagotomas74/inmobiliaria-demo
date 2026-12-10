import "server-only";

import { connectDB } from "@/lib/mongodb";

import Notification from "@/models/Notification";

import { createNotificationSchema } from "@/validations/notification";

import type { CreateNotificationInput } from "@/types/notification";

/* ========================================= */
/* CREAR NOTIFICACIÓN                        */
/* ========================================= */

export async function createNotification(
  input: CreateNotificationInput,
): Promise<boolean> {
  const validation = createNotificationSchema.safeParse(input);

  if (!validation.success) {
    console.error(
      "Datos de notificación inválidos:",
      validation.error.issues.map((issue) => issue.path.join(".")),
    );

    return false;
  }

  try {
    await connectDB();

    const data = validation.data;

    await Notification.updateOne(
      {
        deduplicationKey: data.deduplicationKey,
      },
      {
        $setOnInsert: {
          ...data,

          isRead: false,

          readAt: null,

          createdAt: new Date(),

          updatedAt: new Date(),
        },
      },
      {
        upsert: true,

        runValidators: true,

        timestamps: false,
      },
    );

    return true;
  } catch (error) {
    /* ===================================== */
    /* NOTIFICACIÓN DUPLICADA                 */
    /* ===================================== */

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return true;
    }

    console.error(
      "Error al generar notificación:",
      error instanceof Error ? error.name : "UnknownError",
    );

    return false;
  }
}
