import { z } from "zod";

import { INSTITUTIONAL_ICONS } from "@/types/institutional";

/* ========================================= */
/* URL DE IMÁGENES                           */
/* ========================================= */

const imageUrlSchema = z.union([
  z.literal(""),

  z.url().refine(
    (value) => {
      try {
        const url = new URL(value);

        return url.protocol === "https:" || url.protocol === "http:";
      } catch {
        return false;
      }
    },
    {
      message: "La URL de la imagen no es válida.",
    },
  ),
]);

/* ========================================= */
/* IMÁGENES                                  */
/* ========================================= */

const imageSchema = z.object({
  url: imageUrlSchema,

  publicId: z.string().trim().max(500),
});

/* ========================================= */
/* PRESENTACIÓN                              */
/* ========================================= */

const heroSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Ingresá un título para la portada.")
    .max(150),

  subtitle: z.string().trim().max(500),

  image: imageSchema,
});

/* ========================================= */
/* HISTORIA                                  */
/* ========================================= */

const historySchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Ingresá un título para la historia.")
    .max(150),

  description: z.string().trim().max(15000),

  image: imageSchema,
});

/* ========================================= */
/* MISIÓN Y VISIÓN                           */
/* ========================================= */

const philosophySchema = z.object({
  missionTitle: z.string().trim().min(2).max(150),

  missionDescription: z.string().trim().max(5000),

  visionTitle: z.string().trim().min(2).max(150),

  visionDescription: z.string().trim().max(5000),
});

/* ========================================= */
/* VALORES Y SERVICIOS                       */
/* ========================================= */

const itemSchema = z.object({
  id: z.string().trim().min(1).max(100),

  title: z.string().trim().min(2, "Ingresá un título.").max(120),

  description: z.string().trim().max(2000),

  icon: z.enum(INSTITUTIONAL_ICONS),

  active: z.boolean(),
});

const itemsSchema = z
  .array(itemSchema)
  .max(12, "Podés agregar hasta 12 elementos.")
  .refine(
    (items) => new Set(items.map((item) => item.id)).size === items.length,
    {
      message: "Existen elementos duplicados.",
    },
  );

/* ========================================= */
/* VISIBILIDAD                               */
/* ========================================= */

const visibilitySchema = z.object({
  showHistory: z.boolean(),

  showPhilosophy: z.boolean(),

  showValues: z.boolean(),

  showServices: z.boolean(),

  showOffice: z.boolean(),

  showContact: z.boolean(),
});

/* ========================================= */
/* ESQUEMA PRINCIPAL                         */
/* ========================================= */

export const institutionalSchema = z.object({
  hero: heroSchema,

  history: historySchema,

  philosophy: philosophySchema,

  values: itemsSchema,

  services: itemsSchema,

  visibility: visibilitySchema,
});

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

export type UpdateInstitutionalInput = z.infer<typeof institutionalSchema>;
