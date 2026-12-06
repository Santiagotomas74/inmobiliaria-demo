import { z } from "zod";

import {
  CONTACT_STATUSES,
  CONTACT_TYPES,
  CONTACT_SOURCES,
  CONTACT_PRIORITIES,
} from "@/types/contact";

/* ========================================= */
/* VALIDACIONES AUXILIARES                   */
/* ========================================= */

const emailSchema = z.union([z.literal(""), z.email().max(200)]);

const phoneSchema = z
  .string()
  .trim()
  .max(40)
  .refine(
    (value) =>
      value === "" ||
      (/^[+\d\s().-]+$/.test(value) && value.replace(/\D/g, "").length >= 7),
    "Ingresá un teléfono válido",
  );

const dateSchema = z.iso
  .datetime({
    offset: true,
  })
  .nullable();

const propertyIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "El identificador de la propiedad no es válido")
  .nullable();

/* ========================================= */
/* ESQUEMA BASE                              */
/* ========================================= */

const contactBaseSchema = z.object({
  name: z.string().trim().min(2).max(120),

  email: emailSchema.default(""),

  phone: phoneSchema.default(""),

  type: z.enum(CONTACT_TYPES).default("general"),

  source: z.enum(CONTACT_SOURCES).default("web"),

  propertyId: propertyIdSchema.default(null),

  propertyTitle: z.string().trim().max(150).default(""),

  message: z.string().trim().min(5).max(5000),

  status: z.enum(CONTACT_STATUSES).default("pendiente"),

  priority: z.enum(CONTACT_PRIORITIES).default("normal"),

  internalNotes: z.string().trim().max(10000).default(""),

  isRead: z.boolean().default(false),

  contactedAt: dateSchema.default(null),

  followUpAt: dateSchema.default(null),
});

/* ========================================= */
/* CREAR CONSULTA                            */
/* ========================================= */

export const createContactSchema = contactBaseSchema.superRefine(
  (data, ctx) => {
    if (!data.email && !data.phone) {
      ctx.addIssue({
        code: "custom",
        path: ["phone"],
        message: "Ingresá al menos un teléfono o correo electrónico",
      });
    }

    if (data.type === "propiedad" && !data.propertyId) {
      ctx.addIssue({
        code: "custom",
        path: ["propertyId"],
        message: "Seleccioná la propiedad relacionada con la consulta",
      });
    }
  },
);

/* ========================================= */
/* ACTUALIZAR CONSULTA                       */
/* ========================================= */

export const updateContactSchema = z
  .object({
    name: z.string().trim().min(2).max(120).optional(),

    email: emailSchema.optional(),

    phone: phoneSchema.optional(),

    type: z.enum(CONTACT_TYPES).optional(),

    source: z.enum(CONTACT_SOURCES).optional(),

    propertyId: propertyIdSchema.optional(),

    propertyTitle: z.string().trim().max(150).optional(),

    message: z.string().trim().min(5).max(5000).optional(),

    status: z.enum(CONTACT_STATUSES).optional(),

    priority: z.enum(CONTACT_PRIORITIES).optional(),

    internalNotes: z.string().trim().max(10000).optional(),

    isRead: z.boolean().optional(),

    contactedAt: dateSchema.optional(),

    followUpAt: dateSchema.optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    "No se ingresaron datos para actualizar",
  );

/* ========================================= */
/* FILTROS                                   */
/* ========================================= */

export const contactFiltersSchema = z.object({
  search: z.string().trim().max(150).optional(),

  status: z.enum(CONTACT_STATUSES).optional(),

  type: z.enum(CONTACT_TYPES).optional(),

  source: z.enum(CONTACT_SOURCES).optional(),

  priority: z.enum(CONTACT_PRIORITIES).optional(),

  isRead: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),

  page: z.coerce.number().int().min(1).max(10000).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(12),
});

/* ========================================= */
/* TIPOS DE ENTRADA                          */
/* ========================================= */

export type CreateContactInput = z.input<typeof createContactSchema>;

export type UpdateContactInput = z.input<typeof updateContactSchema>;
