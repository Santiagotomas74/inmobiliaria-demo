import mongoose, { Schema, type Model } from "mongoose";

import {
  PROPERTY_TYPES,
  PROPERTY_CURRENCIES,
  PROPERTY_CONDITIONS,
} from "@/types/property";

import { CONTACT_SOURCES } from "@/types/contact";

import {
  VALUATION_STATUSES,
  VALUATION_OPERATIONS,
  type ValuationData,
} from "@/types/valuation";

/* ========================================= */
/* INTERFAZ DEL DOCUMENTO                     */
/* ========================================= */

interface ValuationDocument extends ValuationData {
  createdAt: Date;
  updatedAt: Date;
}

/* ========================================= */
/* ESQUEMA                                   */
/* ========================================= */

const ValuationSchema = new Schema<ValuationDocument>(
  {
    /* ===================================== */
    /* DATOS DEL CLIENTE                     */
    /* ===================================== */

    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 200,
      default: "",
    },

    phone: {
      type: String,
      trim: true,
      maxlength: 40,
      default: "",
    },

    source: {
      type: String,
      enum: CONTACT_SOURCES,
      default: "web",
    },

    /* ===================================== */
    /* DATOS DE LA PROPIEDAD                 */
    /* ===================================== */

    propertyType: {
      type: String,
      enum: PROPERTY_TYPES,
      required: true,
    },

    operation: {
      type: String,
      enum: VALUATION_OPERATIONS,
      required: true,
    },

    /* ===================================== */
    /* UBICACIÓN                             */
    /* ===================================== */

    address: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 250,
    },

    city: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    province: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "Buenos Aires",
    },

    neighborhood: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    /* ===================================== */
    /* SUPERFICIES                           */
    /* ===================================== */

    surfaceTotal: {
      type: Number,
      min: 0,
      default: 0,
    },

    surfaceCovered: {
      type: Number,
      min: 0,
      default: 0,
    },

    /* ===================================== */
    /* CARACTERÍSTICAS                       */
    /* ===================================== */

    rooms: {
      type: Number,
      min: 0,
      default: 0,
    },

    bedrooms: {
      type: Number,
      min: 0,
      default: 0,
    },

    bathrooms: {
      type: Number,
      min: 0,
      default: 0,
    },

    garages: {
      type: Number,
      min: 0,
      default: 0,
    },

    condition: {
      type: String,
      enum: PROPERTY_CONDITIONS,
      default: "bueno",
    },

    age: {
      type: Number,
      min: 0,
      default: 0,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: "",
    },

    /* ===================================== */
    /* GESTIÓN ADMINISTRATIVA                */
    /* ===================================== */

    status: {
      type: String,
      enum: VALUATION_STATUSES,
      default: "pendiente",
    },

    internalNotes: {
      type: String,
      trim: true,
      maxlength: 10000,
      default: "",
    },

    isRead: {
      type: Boolean,
      default: false,
    },

    visitDate: {
      type: String,
      default: null,
    },

    /* ===================================== */
    /* RESULTADO DE LA TASACIÓN              */
    /* ===================================== */

    estimatedValue: {
      type: Number,
      min: 0,
      default: null,
    },

    estimatedCurrency: {
      type: String,
      enum: PROPERTY_CURRENCIES,
      default: "USD",
    },

    valuationNotes: {
      type: String,
      trim: true,
      maxlength: 10000,
      default: "",
    },

    completedAt: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,

    collection: "valuations",

    versionKey: false,
  },
);

/* ========================================= */
/* ÍNDICES GENERALES                         */
/* ========================================= */

// Ordenar solicitudes por fecha de creación.

ValuationSchema.index({
  createdAt: -1,
});

// Filtrar solicitudes por estado.

ValuationSchema.index({
  status: 1,
  createdAt: -1,
});

// Filtrar solicitudes leídas y no leídas.

ValuationSchema.index({
  isRead: 1,
  createdAt: -1,
});

// Filtrar por tipo de propiedad.

ValuationSchema.index({
  propertyType: 1,
  createdAt: -1,
});

// Filtrar por tipo de operación.

ValuationSchema.index({
  operation: 1,
  createdAt: -1,
});

// Consultar visitas programadas.

ValuationSchema.index({
  status: 1,
  visitDate: 1,
});

// Consultar solicitudes por localidad.

ValuationSchema.index({
  city: 1,
  createdAt: -1,
});

/* ========================================= */
/* ÍNDICES PARA ANALÍTICAS                   */
/* ========================================= */

// Consultar tasaciones según su origen
// y período de tiempo.

ValuationSchema.index({
  source: 1,
  createdAt: -1,
});

/* ========================================= */
/* MODELO                                    */
/* ========================================= */

const Valuation: Model<ValuationDocument> =
  (mongoose.models.Valuation as Model<ValuationDocument>) ||
  mongoose.model<ValuationDocument>("Valuation", ValuationSchema);

export default Valuation;
