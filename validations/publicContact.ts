import { z } from "zod";

import { PUBLIC_CONTACT_TYPES } from "@/types/publicContact";

/* ========================================= */
/* EMAIL                                     */
/* ========================================= */

const emailSchema = z
  .string()
  .trim()
  .max(254, "El correo electrónico es demasiado largo")
  .refine((value) => value === "" || z.email().safeParse(value).success, {
    message: "Ingresá un correo electrónico válido",
  });

/* ========================================= */
/* TELÉFONO                                  */
/* ========================================= */

const phoneSchema = z
  .string()
  .trim()
  .max(30, "El teléfono es demasiado largo")
  .refine(
    (value) => {
      if (!value) return true;

      const validCharacters = /^[+\d\s()-]+$/.test(value);

      const digits = value.replace(/\D/g, "");

      return validCharacters && digits.length >= 7 && digits.length <= 15;
    },
    {
      message: "Ingresá un teléfono válido",
    },
  );

/* ========================================= */
/* ESQUEMA PRINCIPAL                         */
/* ========================================= */

export const publicContactSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Ingresá tu nombre y apellido")
      .max(120, "El nombre es demasiado largo"),

    email: emailSchema,

    phone: phoneSchema,

    type: z.enum(PUBLIC_CONTACT_TYPES),

    propertyId: z
      .string()
      .regex(/^[a-f\d]{24}$/i, "La propiedad seleccionada no es válida")
      .nullable(),

    message: z
      .string()
      .trim()
      .min(5, "Ingresá un mensaje de al menos 5 caracteres")
      .max(5000, "El mensaje no puede superar los 5000 caracteres"),

    acceptedPrivacy: z.boolean().refine((value) => value === true, {
      message: "Debés aceptar el tratamiento de tus datos",
    }),

    website: z.string().max(500).default(""),
  })
  .strict()
  .superRefine((data, context) => {
    /* ===================================== */
    /* REQUERIR UN MEDIO DE CONTACTO          */
    /* ===================================== */

    if (!data.email && !data.phone) {
      context.addIssue({
        code: "custom",
        path: ["email"],
        message: "Ingresá al menos un correo electrónico o teléfono",
      });
    }

    /* ===================================== */
    /* CONSULTA POR PROPIEDAD                 */
    /* ===================================== */

    if (
      (data.type === "propiedad" || data.type === "visita") &&
      !data.propertyId
    ) {
      context.addIssue({
        code: "custom",
        path: ["propertyId"],
        message: "Seleccioná una propiedad",
      });
    }
  });

/* ========================================= */
/* TIPO INFERIDO                             */
/* ========================================= */

export type PublicContactInput = z.infer<typeof publicContactSchema>;
