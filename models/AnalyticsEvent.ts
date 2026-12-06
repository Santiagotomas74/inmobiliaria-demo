import mongoose, { Schema, type Model } from "mongoose";

import {
  ANALYTICS_EVENT_TYPES,
  ANALYTICS_SOURCES,
  type AnalyticsEventDocument,
} from "@/types/analytics";

/* ========================================= */
/* ESQUEMA                                   */
/* ========================================= */

const AnalyticsEventSchema = new Schema<AnalyticsEventDocument>(
  {
    event: {
      type: String,

      enum: ANALYTICS_EVENT_TYPES,

      required: true,
    },

    propertyId: {
      type: String,

      ref: "Property",

      default: null,
    },

    sessionId: {
      type: String,

      default: null,

      maxlength: 100,
    },

    source: {
      type: String,

      enum: ANALYTICS_SOURCES,

      default: "other",
    },

    deduplicationKey: {
      type: String,

      default: null,

      maxlength: 250,
    },

    createdAt: {
      type: Date,

      default: Date.now,

      immutable: true,
    },
  },
  {
    collection: "analytics_events",

    versionKey: false,

    timestamps: false,
  },
);

/* ========================================= */
/* ÍNDICES                                   */
/* ========================================= */

// Consultar eventos por tipo y fecha.

AnalyticsEventSchema.index({
  event: 1,
  createdAt: -1,
});

// Consultar estadísticas de una propiedad.

AnalyticsEventSchema.index({
  propertyId: 1,
  event: 1,
  createdAt: -1,
});

// Consultar actividad por sesión.

AnalyticsEventSchema.index({
  sessionId: 1,
  createdAt: -1,
});

// Evitar registros duplicados.

AnalyticsEventSchema.index(
  {
    deduplicationKey: 1,
  },
  {
    unique: true,

    partialFilterExpression: {
      deduplicationKey: {
        $type: "string",
      },
    },
  },
);

/* ========================================= */
/* RETENCIÓN AUTOMÁTICA                       */
/* ========================================= */

// Conservar eventos durante 730 días.

AnalyticsEventSchema.index(
  {
    createdAt: 1,
  },
  {
    expireAfterSeconds: 60 * 60 * 24 * 730,
  },
);

/* ========================================= */
/* MODELO                                    */
/* ========================================= */

const AnalyticsEvent: Model<AnalyticsEventDocument> =
  (mongoose.models.AnalyticsEvent as Model<AnalyticsEventDocument>) ||
  mongoose.model<AnalyticsEventDocument>(
    "AnalyticsEvent",
    AnalyticsEventSchema,
  );

export default AnalyticsEvent;
