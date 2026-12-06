import { z } from "zod";

import {
  PUBLIC_ANALYTICS_EVENT_TYPES,
  ANALYTICS_SOURCES,
  ANALYTICS_PERIODS,
} from "@/types/analytics";

/* ========================================= */
/* IDENTIFICADOR DE PROPIEDAD                */
/* ========================================= */

const propertyIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Identificador de propiedad inválido")
  .nullable()
  .optional();

/* ========================================= */
/* IDENTIFICADOR DE SESIÓN                   */
/* ========================================= */

const sessionIdSchema = z
  .string()
  .regex(/^[a-zA-Z0-9_-]{16,100}$/, "Identificador de sesión inválido")
  .nullable()
  .optional();

/* ========================================= */
/* EVENTOS PÚBLICOS                          */
/* ========================================= */

export const publicAnalyticsSchema = z
  .object({
    event: z.enum(PUBLIC_ANALYTICS_EVENT_TYPES),

    propertyId: propertyIdSchema,

    sessionId: sessionIdSchema,

    source: z.enum(ANALYTICS_SOURCES).default("other"),
  })
  .strict()
  .superRefine((data, context) => {
    const requiresProperty = [
      "property_view",
      "property_share",
      "favorite_add",
    ].includes(data.event);

    if (requiresProperty && !data.propertyId) {
      context.addIssue({
        code: "custom",

        path: ["propertyId"],

        message: "El evento requiere una propiedad",
      });
    }

    if (data.event === "property_view" && !data.sessionId) {
      context.addIssue({
        code: "custom",

        path: ["sessionId"],

        message: "La visita requiere una sesión",
      });
    }
  });

/* ========================================= */
/* FILTROS ADMINISTRATIVOS                   */
/* ========================================= */

export const analyticsFiltersSchema = z.object({
  period: z.enum(ANALYTICS_PERIODS).default("30"),

  propertyId: z
    .string()
    .regex(/^[a-fA-F0-9]{24}$/)
    .optional(),
});

/* ========================================= */
/* TIPOS INFERIDOS                           */
/* ========================================= */

export type ValidatedPublicAnalyticsInput = z.infer<
  typeof publicAnalyticsSchema
>;

export type AnalyticsFiltersInput = z.infer<typeof analyticsFiltersSchema>;
