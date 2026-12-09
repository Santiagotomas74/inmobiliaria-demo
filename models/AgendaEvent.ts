import mongoose, { Schema, type Model } from "mongoose";

import {
  AGENDA_EVENT_TYPES,
  AGENDA_EVENT_STATUSES,
  AGENDA_PRIORITIES,
  type AgendaEventDocument,
} from "@/types/agenda";

/* ========================================= */
/* ESQUEMA                                   */
/* ========================================= */

const AgendaEventSchema = new Schema<AgendaEventDocument>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: 3000,
    },

    type: {
      type: String,
      enum: AGENDA_EVENT_TYPES,
      required: true,
    },

    status: {
      type: String,
      enum: AGENDA_EVENT_STATUSES,
      default: "scheduled",
    },

    priority: {
      type: String,
      enum: AGENDA_PRIORITIES,
      default: "normal",
    },

    source: {
      type: String,
      enum: ["manual", "contact"],
      default: "manual",
      immutable: true,
    },

    startDate: {
      type: Date,
      required: true,
    },

    endDate: {
      type: Date,
      default: null,
    },

    allDay: {
      type: Boolean,
      default: false,
    },

    clientName: {
      type: String,
      trim: true,
      default: "",
      maxlength: 120,
    },

    clientPhone: {
      type: String,
      trim: true,
      default: "",
      maxlength: 40,
    },

    clientEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
      maxlength: 254,
    },

    location: {
      type: String,
      trim: true,
      default: "",
      maxlength: 300,
    },

    propertyId: {
      type: String,
      ref: "Property",
      default: null,
    },

    propertyTitle: {
      type: String,
      default: "",
    },

    contactId: {
      type: String,
      ref: "Contact",
      default: null,
    },

    valuationId: {
      type: String,
      ref: "Valuation",
      default: null,
    },

    notes: {
      type: String,
      trim: true,
      default: "",
      maxlength: 5000,
    },

    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    collection: "agenda_events",

    timestamps: true,

    versionKey: false,
  },
);

/* ========================================= */
/* ÍNDICES                                   */
/* ========================================= */

// Consultar compromisos por fecha.

AgendaEventSchema.index({
  startDate: 1,
});

// Consultar compromisos por estado y fecha.

AgendaEventSchema.index({
  status: 1,
  startDate: 1,
});

// Consultar compromisos de una propiedad.

AgendaEventSchema.index({
  propertyId: 1,
  startDate: 1,
});

// Consultar compromisos vinculados a consultas.

AgendaEventSchema.index({
  contactId: 1,
  startDate: 1,
});

/* ========================================= */
/* MODELO                                    */
/* ========================================= */

const AgendaEvent: Model<AgendaEventDocument> =
  (mongoose.models.AgendaEvent as Model<AgendaEventDocument>) ||
  mongoose.model<AgendaEventDocument>("AgendaEvent", AgendaEventSchema);

export default AgendaEvent;
