import mongoose, { Schema, type Model } from "mongoose";

import {
  INSTITUTIONAL_ICONS,
  type InstitutionalData,
} from "@/types/institutional";

import { DEFAULT_INSTITUTIONAL } from "@/config/defaultInstitutional";

/* ========================================= */
/* DOCUMENTO MONGODB                         */
/* ========================================= */

interface InstitutionalDocument extends InstitutionalData {
  key: "main";

  createdAt: Date;

  updatedAt: Date;
}

/* ========================================= */
/* IMÁGENES                                  */
/* ========================================= */

const ImageSchema = new Schema(
  {
    url: {
      type: String,
      default: "",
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
/* PRESENTACIÓN                              */
/* ========================================= */

const HeroSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    subtitle: {
      type: String,
      default: "",
      maxlength: 500,
    },

    image: {
      type: ImageSchema,
      default: () => ({
        url: "",
        publicId: "",
      }),
    },
  },
  {
    _id: false,
  },
);

/* ========================================= */
/* HISTORIA                                  */
/* ========================================= */

const HistorySchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    description: {
      type: String,
      default: "",
      maxlength: 15000,
    },

    image: {
      type: ImageSchema,
      default: () => ({
        url: "",
        publicId: "",
      }),
    },
  },
  {
    _id: false,
  },
);

/* ========================================= */
/* FILOSOFÍA                                 */
/* ========================================= */

const PhilosophySchema = new Schema(
  {
    missionTitle: {
      type: String,
      default: "Nuestra misión",
      maxlength: 150,
    },

    missionDescription: {
      type: String,
      default: "",
      maxlength: 5000,
    },

    visionTitle: {
      type: String,
      default: "Nuestra visión",
      maxlength: 150,
    },

    visionDescription: {
      type: String,
      default: "",
      maxlength: 5000,
    },
  },
  {
    _id: false,
  },
);

/* ========================================= */
/* VALORES Y SERVICIOS                       */
/* ========================================= */

const ItemSchema = new Schema(
  {
    id: {
      type: String,
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },

    description: {
      type: String,
      default: "",
      maxlength: 2000,
    },

    icon: {
      type: String,
      enum: INSTITUTIONAL_ICONS,
      default: "check",
    },

    active: {
      type: Boolean,
      default: true,
    },
  },
  {
    _id: false,
  },
);

/* ========================================= */
/* VISIBILIDAD                               */
/* ========================================= */

const VisibilitySchema = new Schema(
  {
    showHistory: {
      type: Boolean,
      default: true,
    },

    showPhilosophy: {
      type: Boolean,
      default: true,
    },

    showValues: {
      type: Boolean,
      default: true,
    },

    showServices: {
      type: Boolean,
      default: true,
    },

    showOffice: {
      type: Boolean,
      default: true,
    },

    showContact: {
      type: Boolean,
      default: true,
    },
  },
  {
    _id: false,
  },
);

/* ========================================= */
/* ESQUEMA PRINCIPAL                         */
/* ========================================= */

const InstitutionalSchema = new Schema<InstitutionalDocument>(
  {
    key: {
      type: String,

      enum: ["main"],

      default: "main",

      required: true,

      unique: true,

      immutable: true,
    },

    hero: {
      type: HeroSchema,

      default: () => structuredClone(DEFAULT_INSTITUTIONAL.hero),
    },

    history: {
      type: HistorySchema,

      default: () => structuredClone(DEFAULT_INSTITUTIONAL.history),
    },

    philosophy: {
      type: PhilosophySchema,

      default: () => structuredClone(DEFAULT_INSTITUTIONAL.philosophy),
    },

    values: {
      type: [ItemSchema],

      default: () => structuredClone(DEFAULT_INSTITUTIONAL.values),
    },

    services: {
      type: [ItemSchema],

      default: () => structuredClone(DEFAULT_INSTITUTIONAL.services),
    },

    visibility: {
      type: VisibilitySchema,

      default: () => structuredClone(DEFAULT_INSTITUTIONAL.visibility),
    },
  },
  {
    timestamps: true,

    collection: "institutional",

    versionKey: false,
  },
);

/* ========================================= */
/* EXPORTACIÓN                               */
/* ========================================= */

const Institutional: Model<InstitutionalDocument> =
  (mongoose.models.Institutional as Model<InstitutionalDocument>) ||
  mongoose.model<InstitutionalDocument>("Institutional", InstitutionalSchema);

export default Institutional;
