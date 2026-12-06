import { z } from "zod";

import { PROPERTY_TYPES, PROPERTY_CONDITIONS } from "@/types/property";

import { PUBLIC_VALUATION_OPERATIONS } from "@/types/publicValuation";

/* ========================================= */
/* VALIDACIONES REUTILIZABLES                 */
/* ========================================= */

const emailSchema = z
  .string()
  .trim()
  .max(254)
  .refine((value) => value === "" || z.email().safeParse(value).success, {
    message: "Ingresá un correo electrónico válido",
  });

const phoneSchema = z
  .string()
  .trim()
  .max(30)
  .refine(
    (value) => {
      if (!value) return true;

      const digits = value.replace(/\D/g, "");

      return (
        /^[+\d\s()-]+$/.test(value) && digits.length >= 7 && digits.length <= 15
      );
    },
    {
      message: "Ingresá un teléfono válido",
    },
  );

const surfaceSchema = z
  .number()
  .finite()
  .min(0, "La superficie no puede ser negativa")
  .max(100000000, "La superficie es demasiado grande");

const quantitySchema = z
  .number()
  .int("Ingresá un número entero")
  .min(0, "El valor no puede ser negativo")
  .max(1000, "El valor es demasiado grande");

/* ========================================= */
/* PASO 1: INFORMACIÓN DEL INMUEBLE           */
/* ========================================= */

export const valuationPropertySchema = z.object({
  propertyType: z.enum(PROPERTY_TYPES),

  operation: z.enum(PUBLIC_VALUATION_OPERATIONS),

  address: z
    .string()
    .trim()
    .min(3, "Ingresá la dirección del inmueble")
    .max(250),

  city: z.string().trim().min(2, "Ingresá la localidad").max(120),

  province: z.string().trim().min(2, "Ingresá la provincia").max(120),

  neighborhood: z.string().trim().max(120),
});

/* ========================================= */
/* PASO 2: CARACTERÍSTICAS                    */
/* ========================================= */

const valuationFeaturesFields = {
  surfaceTotal: surfaceSchema,

  surfaceCovered: surfaceSchema,

  rooms: quantitySchema,

  bedrooms: quantitySchema,

  bathrooms: quantitySchema,

  garages: quantitySchema,

  age: z.number().int().min(0).max(500),

  condition: z.enum(PROPERTY_CONDITIONS),
};

export const valuationFeaturesSchema = z
  .object(valuationFeaturesFields)
  .superRefine((data, context) => {
    if (data.surfaceTotal > 0 && data.surfaceCovered > data.surfaceTotal) {
      context.addIssue({
        code: "custom",

        path: ["surfaceCovered"],

        message: "La superficie cubierta no puede superar la superficie total",
      });
    }
  });

/* ========================================= */
/* PASO 3: DATOS DE CONTACTO                  */
/* ========================================= */

const valuationContactFields = {
  name: z.string().trim().min(2, "Ingresá tu nombre y apellido").max(120),

  email: emailSchema,

  phone: phoneSchema,

  description: z
    .string()
    .trim()
    .max(5000, "La descripción no puede superar los 5000 caracteres"),

  acceptedPrivacy: z.boolean().refine((value) => value === true, {
    message: "Debés aceptar el tratamiento de tus datos",
  }),

  website: z.string().max(500).default(""),
};

export const valuationContactSchema = z
  .object(valuationContactFields)
  .superRefine((data, context) => {
    if (!data.email && !data.phone) {
      context.addIssue({
        code: "custom",

        path: ["email"],

        message: "Ingresá al menos un correo electrónico o teléfono",
      });
    }
  });

/* ========================================= */
/* ESQUEMA COMPLETO                          */
/* ========================================= */

export const publicValuationSchema = z
  .object({
    ...valuationPropertySchema.shape,

    ...valuationFeaturesFields,

    ...valuationContactFields,
  })
  .strict()
  .superRefine((data, context) => {
    if (data.surfaceTotal > 0 && data.surfaceCovered > data.surfaceTotal) {
      context.addIssue({
        code: "custom",

        path: ["surfaceCovered"],

        message: "La superficie cubierta no puede superar la superficie total",
      });
    }

    if (!data.email && !data.phone) {
      context.addIssue({
        code: "custom",

        path: ["email"],

        message: "Ingresá al menos un correo electrónico o teléfono",
      });
    }
  });

/* ========================================= */
/* TIPO INFERIDO                             */
/* ========================================= */

export type PublicValuationInput = z.infer<typeof publicValuationSchema>;
