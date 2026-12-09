import { z } from "zod";

import {
  AGENDA_EVENT_TYPES,
  AGENDA_EVENT_STATUSES,
  AGENDA_EVENT_SOURCES,
  AGENDA_PRIORITIES,
} from "@/types/agenda";

/* ========================================= */
/* IDENTIFICADORES                           */
/* ========================================= */

const objectIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Identificador inválido");

const nullableObjectIdSchema = objectIdSchema.nullable();

/* ========================================= */
/* FECHAS                                    */
/* ========================================= */

const dateTimeSchema = z.iso.datetime({
  offset: true,
});

const nullableDateTimeSchema = dateTimeSchema.nullable();

/* ========================================= */
/* EMAIL                                     */
/* ========================================= */

const emailSchema = z.union([
  z.literal(""),

  z.email("El correo electrónico no es válido"),
]);

/* ========================================= */
/* TELÉFONO                                  */
/* ========================================= */

const phoneSchema = z
  .string()
  .trim()
  .max(40)
  .refine(
    (value) => {
      if (!value) return true;

      const digits = value.replace(/\D/g, "");

      return (
        /^[+\d\s()-]+$/.test(value) && digits.length >= 7 && digits.length <= 15
      );
    },
    {
      message: "El teléfono ingresado no es válido",
    },
  );

/* ========================================= */
/* CAMPOS BASE                               */
/* ========================================= */

const agendaEventFields = {
  title: z.string().trim().min(3, "Ingresá un título").max(150),

  description: z.string().trim().max(3000).default(""),

  type: z.enum(AGENDA_EVENT_TYPES),

  status: z.enum(AGENDA_EVENT_STATUSES).default("scheduled"),

  priority: z.enum(AGENDA_PRIORITIES).default("normal"),

  startDate: dateTimeSchema,

  endDate: nullableDateTimeSchema.default(null),

  allDay: z.boolean().default(false),

  clientName: z.string().trim().max(120).default(""),

  clientPhone: phoneSchema.default(""),

  clientEmail: emailSchema.default(""),

  location: z.string().trim().max(300).default(""),

  propertyId: nullableObjectIdSchema.default(null),

  notes: z.string().trim().max(5000).default(""),
};

/* ========================================= */
/* ESQUEMA BASE                              */
/* ========================================= */

const agendaEventBaseSchema = z.object(agendaEventFields).strict();

/* ========================================= */
/* CREAR EVENTO                              */
/* ========================================= */

export const createAgendaEventSchema = agendaEventBaseSchema
  .extend({
    source: z.enum(["manual", "contact"]).default("manual"),

    contactId: nullableObjectIdSchema.default(null),
  })
  .superRefine((data, context) => {
    /* VALIDAR HORARIOS */

    if (
      data.endDate &&
      new Date(data.endDate).getTime() <= new Date(data.startDate).getTime()
    ) {
      context.addIssue({
        code: "custom",

        path: ["endDate"],

        message: "La fecha de finalización debe ser posterior al inicio",
      });
    }

    /* VALIDAR ORIGEN */

    if (data.source === "contact" && !data.contactId) {
      context.addIssue({
        code: "custom",

        path: ["contactId"],

        message: "Seleccioná una consulta relacionada",
      });
    }

    if (data.source === "manual" && data.contactId) {
      context.addIssue({
        code: "custom",

        path: ["contactId"],

        message: "El evento manual no debe tener una consulta asociada",
      });
    }

    /* VALIDAR VISITAS */

    if (data.type === "property_visit" && !data.propertyId && !data.location) {
      context.addIssue({
        code: "custom",

        path: ["location"],

        message: "Seleccioná una propiedad o ingresá su ubicación",
      });
    }
  });

/* ========================================= */
/* ACTUALIZAR EVENTO                         */
/* ========================================= */

export const updateAgendaEventSchema = agendaEventBaseSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "No se recibieron datos para actualizar",
  });

/* ========================================= */
/* FILTROS                                   */
/* ========================================= */

export const agendaFiltersSchema = z
  .object({
    from: z.iso.date(),

    to: z.iso.date(),

    type: z.enum(AGENDA_EVENT_TYPES).optional(),

    status: z.enum(AGENDA_EVENT_STATUSES).optional(),

    source: z.enum(AGENDA_EVENT_SOURCES).optional(),

    search: z.string().trim().max(150).optional(),
  })
  .superRefine((data, context) => {
    const from = new Date(`${data.from}T00:00:00Z`);

    const to = new Date(`${data.to}T00:00:00Z`);

    const difference = (to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24);

    if (difference < 0) {
      context.addIssue({
        code: "custom",

        path: ["to"],

        message: "El rango de fechas no es válido",
      });
    }

    if (difference > 365) {
      context.addIssue({
        code: "custom",

        path: ["to"],

        message: "El período no puede superar los 366 días",
      });
    }
  });

/* ========================================= */
/* TIPOS INFERIDOS                           */
/* ========================================= */

export type CreateAgendaEventInput = z.input<typeof createAgendaEventSchema>;

export type UpdateAgendaEventInput = z.input<typeof updateAgendaEventSchema>;

export type AgendaFiltersInput = z.infer<typeof agendaFiltersSchema>;
