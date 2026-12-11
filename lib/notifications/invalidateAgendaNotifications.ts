import "server-only";

import { connectDB } from "@/lib/mongodb";

import Notification from "@/models/Notification";

/* ========================================= */
/* INVALIDAR NOTIFICACIONES DE AGENDA        */
/* ========================================= */

export async function invalidateAgendaNotifications(
  eventId: string,
): Promise<number> {
  if (!eventId.trim()) {
    return 0;
  }

  try {
    await connectDB();

    const now = new Date();

    const result = await Notification.collection.updateMany(
      {
        module: "agenda",

        entityId: eventId,

        type: {
          $in: ["agenda_reminder", "agenda_overdue"],
        },

        deduplicationKey: {
          $not: /^invalidated:/,
        },
      },
      [
        {
          $set: {
            deduplicationKey: {
              $concat: [
                "invalidated:",
                {
                  $toString: "$_id",
                },
              ],
            },

            deletedAt: {
              $cond: [
                {
                  $eq: ["$isRead", false],
                },

                {
                  $ifNull: ["$deletedAt", now],
                },

                {
                  $ifNull: ["$deletedAt", null],
                },
              ],
            },

            updatedAt: now,
          },
        },
      ],
    );

    return result.modifiedCount;
  } catch (error) {
    console.error(
      "Error al invalidar notificaciones de Agenda:",
      error instanceof Error ? error.name : "UnknownError",
    );

    return 0;
  }
}
