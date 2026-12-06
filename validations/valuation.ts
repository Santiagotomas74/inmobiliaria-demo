import { z } from "zod";

import {
  PROPERTY_TYPES,
  PROPERTY_CURRENCIES,
  PROPERTY_CONDITIONS,
} from "@/types/property";

import { CONTACT_SOURCES } from "@/types/contact";

import { VALUATION_STATUSES, VALUATION_OPERATIONS } from "@/types/valuation";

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

const numberSchema = z.number().finite().min(0);

const integerSchema = z.number().int().min(0);

const dateSchema = z.iso
  .datetime({
    offset: true,
  })
  .nullable();

/* ========================================= */
/* ESQUEMA BASE                              */
/* ========================================= */

const valuationBaseSchema = z.object({
  name: z.string().trim().min(2).max(120),

  email: emailSchema.default(""),

  phone: phoneSchema.default(""),

  source: z.enum(CONTACT_SOURCES).default("web"),

  propertyType: z.enum(PROPERTY_TYPES),

  operation: z.enum(VALUATION_OPERATIONS),

  address: z.string().trim().min(3).max(250),

  city: z.string().trim().min(2).max(100),

  province: z.string().trim().min(2).max(100).default("Buenos Aires"),

  neighborhood: z.string().trim().max(100).default(""),

  surfaceTotal: numberSchema.default(0),

  surfaceCovered: numberSchema.default(0),

  rooms: integerSchema.default(0),

  bedrooms: integerSchema.default(0),

  bathrooms: integerSchema.default(0),

  garages: integerSchema.default(0),

  condition: z.enum(PROPERTY_CONDITIONS).default("bueno"),

  age: integerSchema.default(0),

  description: z.string().trim().max(5000).default(""),

  status: z.enum(VALUATION_STATUSES).default("pendiente"),

  internalNotes: z.string().trim().max(10000).default(""),

  isRead: z.boolean().default(false),

  visitDate: dateSchema.default(null),

  estimatedValue: numberSchema.nullable().default(null),

  estimatedCurrency: z.enum(PROPERTY_CURRENCIES).default("USD"),

  valuationNotes: z.string().trim().max(10000).default(""),

  completedAt: dateSchema.default(null),
});

/* ========================================= */
/* CREAR TASACIÓN                            */
/* ========================================= */

export const createValuationSchema = valuationBaseSchema.superRefine(
  (data, ctx) => {
    if (!data.email && !data.phone) {
      ctx.addIssue({
        code: "custom",
        path: ["phone"],
        message: "Ingresá al menos un teléfono o correo electrónico",
      });
    }

    if (data.surfaceTotal > 0 && data.surfaceCovered > data.surfaceTotal) {
      ctx.addIssue({
        code: "custom",
        path: ["surfaceCovered"],
        message: "La superficie cubierta no puede superar la superficie total",
      });
    }

    if (data.status === "visita_programada" && !data.visitDate) {
      ctx.addIssue({
        code: "custom",
        path: ["visitDate"],
        message: "Ingresá una fecha para programar la visita",
      });
    }

    if (
      data.status === "completada" &&
      (data.estimatedValue === null || data.estimatedValue <= 0)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["estimatedValue"],
        message: "Ingresá el valor estimado para completar la tasación",
      });
    }
  },
);

/* ========================================= */
/* ACTUALIZAR TASACIÓN                       */
/* ========================================= */

export const updateValuationSchema = z
  .object({
    name: z.string().trim().min(2).max(120).optional(),

    email: emailSchema.optional(),

    phone: phoneSchema.optional(),

    source: z.enum(CONTACT_SOURCES).optional(),

    propertyType: z.enum(PROPERTY_TYPES).optional(),

    operation: z.enum(VALUATION_OPERATIONS).optional(),

    address: z.string().trim().min(3).max(250).optional(),

    city: z.string().trim().min(2).max(100).optional(),

    province: z.string().trim().min(2).max(100).optional(),

    neighborhood: z.string().trim().max(100).optional(),

    surfaceTotal: numberSchema.optional(),

    surfaceCovered: numberSchema.optional(),

    rooms: integerSchema.optional(),

    bedrooms: integerSchema.optional(),

    bathrooms: integerSchema.optional(),

    garages: integerSchema.optional(),

    condition: z.enum(PROPERTY_CONDITIONS).optional(),

    age: integerSchema.optional(),

    description: z.string().trim().max(5000).optional(),

    status: z.enum(VALUATION_STATUSES).optional(),

    internalNotes: z.string().trim().max(10000).optional(),

    isRead: z.boolean().optional(),

    visitDate: dateSchema.optional(),

    estimatedValue: numberSchema.nullable().optional(),

    estimatedCurrency: z.enum(PROPERTY_CURRENCIES).optional(),

    valuationNotes: z.string().trim().max(10000).optional(),

    completedAt: dateSchema.optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    "No se ingresaron datos para actualizar",
  );

/* ========================================= */
/* FILTROS                                   */
/* ========================================= */

export const valuationFiltersSchema = z.object({
  search: z.string().trim().max(150).optional(),

  status: z.enum(VALUATION_STATUSES).optional(),

  propertyType: z.enum(PROPERTY_TYPES).optional(),

  operation: z.enum(VALUATION_OPERATIONS).optional(),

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

export type CreateValuationInput = z.input<typeof createValuationSchema>;

export type UpdateValuationInput = z.input<typeof updateValuationSchema>;
