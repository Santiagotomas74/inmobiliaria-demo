import mongoose, { Schema, type Model } from "mongoose";

import {
  PROPERTY_TYPES,
  PROPERTY_OPERATIONS,
  PROPERTY_CURRENCIES,
  PROPERTY_STATUSES,
  PROPERTY_CONDITIONS,
  type PropertyDocument,
} from "@/types/property";

/* ========================================= */
/* ESQUEMA GEOJSON                           */
/* ========================================= */

const GeoLocationSchema = new Schema(
  {
    type: {
      type: String,
      enum: ["Point"],
      default: "Point",
      required: true,
    },

    coordinates: {
      type: [Number],
      required: true,
      default: undefined,

      validate: {
        validator: function (coordinates: number[]) {
          if (!Array.isArray(coordinates)) {
            return false;
          }

          if (coordinates.length !== 2) {
            return false;
          }

          const [longitude, latitude] = coordinates;

          return (
            Number.isFinite(longitude) &&
            Number.isFinite(latitude) &&
            longitude >= -180 &&
            longitude <= 180 &&
            latitude >= -90 &&
            latitude <= 90
          );
        },

        message: "Las coordenadas geográficas no son válidas",
      },
    },
  },
  {
    _id: false,
  },
);

/* ========================================= */
/* ESQUEMA DE IMÁGENES                       */
/* ========================================= */

const PropertyImageSchema = new Schema(
  {
    url: {
      type: String,
      required: true,
      trim: true,
    },

    publicId: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    _id: false,
  },
);

/* ========================================= */
/* ESQUEMA PRINCIPAL                         */
/* ========================================= */

const PropertySchema = new Schema<PropertyDocument>(
  {
    /* INFORMACIÓN GENERAL */

    title: {
      type: String,
      required: [true, "El título es obligatorio"],
      trim: true,
      maxlength: 150,
    },

    description: {
      type: String,
      required: [true, "La descripción es obligatoria"],
      trim: true,
      maxlength: 15000,
    },

    type: {
      type: String,
      enum: PROPERTY_TYPES,
      required: true,
    },

    operation: {
      type: String,
      enum: PROPERTY_OPERATIONS,
      required: true,
    },

    /* INFORMACIÓN ECONÓMICA */

    price: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },

    currency: {
      type: String,
      enum: PROPERTY_CURRENCIES,
      default: "USD",
    },

    expenses: {
      type: Number,
      min: 0,
      default: 0,
    },

    priceOnRequest: {
      type: Boolean,
      default: false,
    },

    /* UBICACIÓN */

    address: {
      type: String,
      required: true,
      trim: true,
      maxlength: 250,
    },

    city: {
      type: String,
      required: true,
      trim: true,
    },

    province: {
      type: String,
      trim: true,
      default: "Buenos Aires",
    },

    neighborhood: {
      type: String,
      trim: true,
      default: "",
    },

    postalCode: {
      type: String,
      trim: true,
      default: "",
    },

    location: {
      type: GeoLocationSchema,
      required: true,
    },

    publicLocation: {
      type: GeoLocationSchema,
      default: undefined,
    },

    showExactLocation: {
      type: Boolean,
      default: false,
    },

    /* CARACTERÍSTICAS */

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

    surfaceUncovered: {
      type: Number,
      min: 0,
      default: 0,
    },

    age: {
      type: Number,
      min: 0,
      default: 0,
    },

    floors: {
      type: Number,
      min: 0,
      default: 0,
    },

    condition: {
      type: String,
      enum: PROPERTY_CONDITIONS,
      default: "bueno",
    },

    /* COMODIDADES Y SERVICIOS */

    amenities: {
      type: [String],
      default: [],
    },

    services: {
      type: [String],
      default: [],
    },

    /* MULTIMEDIA */

    images: {
      type: [PropertyImageSchema],
      default: [],
    },

    mainImage: {
      type: String,
      default: "",
      trim: true,
    },

    videoUrl: {
      type: String,
      default: "",
      trim: true,
    },

    videoPublicId: {
      type: String,
      default: "",
      trim: true,
    },

    virtualTourUrl: {
      type: String,
      default: "",
      trim: true,
    },

    /* ESTADO Y PUBLICACIÓN */

    status: {
      type: String,
      enum: PROPERTY_STATUSES,
      default: "disponible",
    },

    featured: {
      type: Boolean,
      default: false,
    },

    active: {
      type: Boolean,
      default: true,
    },

    /* ESTADÍSTICAS */

    views: {
      type: Number,
      min: 0,
      default: 0,
    },
  },

  {
    timestamps: true,
    collection: "properties",
    versionKey: false,
  },
);

/* ========================================= */
/* ÍNDICES GEOESPACIALES                     */
/* ========================================= */

PropertySchema.index({
  location: "2dsphere",
});

PropertySchema.index({
  publicLocation: "2dsphere",
});

/* ========================================= */
/* ÍNDICES DE BÚSQUEDA                       */
/* ========================================= */

PropertySchema.index({
  active: 1,
  operation: 1,
  type: 1,
});

PropertySchema.index({
  active: 1,
  city: 1,
});

PropertySchema.index({
  active: 1,
  featured: 1,
});

PropertySchema.index({
  currency: 1,
  price: 1,
});

PropertySchema.index({
  status: 1,
});

PropertySchema.index({
  createdAt: -1,
});

PropertySchema.index({
  views: -1,
});

/* ========================================= */
/* EXPORTACIÓN                               */
/* ========================================= */

const Property: Model<PropertyDocument> =
  (mongoose.models.Property as Model<PropertyDocument>) ||
  mongoose.model<PropertyDocument>("Property", PropertySchema);

export default Property;
