import mongoose, { Schema, type Model } from "mongoose";

import type { SettingsData } from "@/types/settings";

import { DEFAULT_SETTINGS } from "@/config/defaultSettings";

type SettingsDocument = SettingsData & {
  key: "main";
};

/* ========================================= */
/* ESQUEMAS REUTILIZABLES                     */
/* ========================================= */

const ImageSchema = new Schema(
  {
    url: {
      type: String,
      default: "",
    },

    publicId: {
      type: String,
      default: "",
    },
  },
  {
    _id: false,
  },
);

const CoordinatesSchema = new Schema(
  {
    lat: {
      type: Number,
      required: true,
      min: -90,
      max: 90,
    },

    lng: {
      type: Number,
      required: true,
      min: -180,
      max: 180,
    },
  },
  {
    _id: false,
  },
);

/* ========================================= */
/* INFORMACIÓN GENERAL                       */
/* ========================================= */

const GeneralSchema = new Schema(
  {
    businessName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },

    legalName: {
      type: String,
      default: "",
    },

    licenseNumber: {
      type: String,
      default: "",
    },

    slogan: {
      type: String,
      default: "",
    },

    description: {
      type: String,
      default: "",
    },
  },
  { _id: false },
);

/* ========================================= */
/* IDENTIDAD VISUAL                          */
/* ========================================= */

const BrandingSchema = new Schema(
  {
    logo: {
      type: ImageSchema,
      default: () => ({}),
    },

    favicon: {
      type: ImageSchema,
      default: () => ({}),
    },

    primaryColor: {
      type: String,
      default: "#111c2e",
    },

    secondaryColor: {
      type: String,
      default: "#2563eb",
    },

    accentColor: {
      type: String,
      default: "#d4af37",
    },
  },
  { _id: false },
);

/* ========================================= */
/* CONTACTO                                  */
/* ========================================= */

const ContactSchema = new Schema(
  {
    phone: {
      type: String,
      default: "",
    },

    secondaryPhone: {
      type: String,
      default: "",
    },

    whatsapp: {
      type: String,
      default: "",
    },

    whatsappMessage: {
      type: String,
      default: "",
    },

    email: {
      type: String,
      default: "",
    },

    address: {
      type: String,
      default: "",
    },

    businessHours: {
      type: String,
      default: "",
    },
  },
  { _id: false },
);

/* ========================================= */
/* REDES SOCIALES                            */
/* ========================================= */

const SocialSchema = new Schema(
  {
    instagram: {
      type: String,
      default: "",
    },

    facebook: {
      type: String,
      default: "",
    },

    tiktok: {
      type: String,
      default: "",
    },

    linkedin: {
      type: String,
      default: "",
    },

    youtube: {
      type: String,
      default: "",
    },
  },
  { _id: false },
);

/* ========================================= */
/* SITIO WEB                                 */
/* ========================================= */

const WebsiteSchema = new Schema(
  {
    /* IMAGEN PRINCIPAL */

    heroTitle: {
      type: String,
      required: true,
    },

    heroSubtitle: {
      type: String,
      default: "",
    },

    heroImage: {
      type: ImageSchema,
      default: () => ({}),
    },

    /* SOBRE NOSOTROS */

    aboutTitle: {
      type: String,
      default: "",
    },

    aboutDescription: {
      type: String,
      default: "",
    },

    aboutImage: {
      type: ImageSchema,
      default: () => ({
        url: "",
        publicId: "",
      }),
    },

    /* SEO */

    seoTitle: {
      type: String,
      default: "",
    },

    seoDescription: {
      type: String,
      default: "",
    },

    /* VISIBILIDAD */

    showFeaturedProperties: {
      type: Boolean,
      default: true,
    },

    showPropertyMap: {
      type: Boolean,
      default: true,
    },

    showWhatsAppButton: {
      type: Boolean,
      default: true,
    },

    showValuationSection: {
      type: Boolean,
      default: true,
    },
  },
  { _id: false },
);

/* ========================================= */
/* UBICACIÓN                                 */
/* ========================================= */

const LocationSchema = new Schema(
  {
    city: {
      type: String,
      required: true,
    },

    province: {
      type: String,
      required: true,
    },

    country: {
      type: String,
      required: true,
    },

    officeLocation: {
      type: CoordinatesSchema,
      default: null,
    },

    mapCenter: {
      type: CoordinatesSchema,
      required: true,
    },

    mapZoom: {
      type: Number,
      min: 5,
      max: 19,
      default: 13,
    },
  },
  { _id: false },
);

/* ========================================= */
/* ESQUEMA PRINCIPAL                         */
/* ========================================= */

const SettingsSchema = new Schema<SettingsDocument>(
  {
    key: {
      type: String,
      enum: ["main"],
      default: "main",
      required: true,
      unique: true,
      immutable: true,
    },

    general: {
      type: GeneralSchema,
      default: () => structuredClone(DEFAULT_SETTINGS.general),
    },

    branding: {
      type: BrandingSchema,
      default: () => structuredClone(DEFAULT_SETTINGS.branding),
    },

    contact: {
      type: ContactSchema,
      default: () => structuredClone(DEFAULT_SETTINGS.contact),
    },

    social: {
      type: SocialSchema,
      default: () => structuredClone(DEFAULT_SETTINGS.social),
    },

    website: {
      type: WebsiteSchema,
      default: () => structuredClone(DEFAULT_SETTINGS.website),
    },

    location: {
      type: LocationSchema,
      default: () => structuredClone(DEFAULT_SETTINGS.location),
    },
  },
  {
    timestamps: true,
    versionKey: false,
    collection: "settings",
  },
);

/* ========================================= */
/* MODELO                                    */
/* ========================================= */

const Settings =
  (mongoose.models.Settings as Model<SettingsDocument>) ||
  mongoose.model<SettingsDocument>("Settings", SettingsSchema);

export default Settings;
