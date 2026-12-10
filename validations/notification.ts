import { z } from "zod";

import {
  NOTIFICATION_TYPES,
  NOTIFICATION_MODULES,
  NOTIFICATION_PRIORITIES,
} from "@/types/notification";

/* ========================================= */
/* CREAR NOTIFICACIÓN                        */
/* ========================================= */

export const createNotificationSchema = z
  .object({
    type: z.enum(NOTIFICATION_TYPES),

    module: z.enum(NOTIFICATION_MODULES),

    title: z.string().trim().min(3).max(150),

    message: z.string().trim().min(1).max(1000),

    entityId: z.string().max(150).nullable().default(null),

    href: z
      .string()
      .max(500)
      .refine(
        (value) => /^\/admin(?:\/[a-zA-Z0-9_-]+)*(?:\?[^#\s]*)?$/.test(value),
        {
          message: "La ruta administrativa no es válida",
        },
      ),

    priority: z.enum(NOTIFICATION_PRIORITIES).default("normal"),

    deduplicationKey: z.string().trim().min(3).max(300),
  })
  .strict();

/* ========================================= */
/* FILTROS                                   */
/* ========================================= */

export const notificationFiltersSchema = z.object({
  page: z.coerce.number().int().min(1).max(10000).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(20),

  isRead: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),

  type: z.enum(NOTIFICATION_TYPES).optional(),

  module: z.enum(NOTIFICATION_MODULES).optional(),
});

/* ========================================= */
/* ACTUALIZAR NOTIFICACIÓN                   */
/* ========================================= */

export const updateNotificationSchema = z
  .object({
    isRead: z.boolean(),
  })
  .strict();

/* ========================================= */
/* TIPOS INFERIDOS                           */
/* ========================================= */

export type NotificationFiltersInput = z.infer<
  typeof notificationFiltersSchema
>;

export type UpdateNotificationInput = z.infer<typeof updateNotificationSchema>;
