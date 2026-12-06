import "server-only";

import { cache } from "react";

import { connectDB } from "@/lib/mongodb";

import Settings from "@/models/Settings";

import { DEFAULT_SETTINGS } from "@/config/defaultSettings";

import type { PublicSettings } from "@/types/publicSettings";

/* ========================================= */
/* OBTENER CONFIGURACIÓN PÚBLICA             */
/* ========================================= */

export const getPublicSettings = cache(async (): Promise<PublicSettings> => {
  await connectDB();

  const document = await Settings.findOne({
    key: "main",
  }).lean();

  const settings = document ?? DEFAULT_SETTINGS;

  return {
    general: settings.general,

    branding: {
      logo: {
        url: settings.branding.logo.url,
      },

      favicon: {
        url: settings.branding.favicon.url,
      },

      primaryColor: settings.branding.primaryColor,

      secondaryColor: settings.branding.secondaryColor,

      accentColor: settings.branding.accentColor,
    },

    contact: settings.contact,

    social: settings.social,

    website: {
      ...settings.website,

      heroImage: {
        url: settings.website.heroImage.url,
      },
    },

    location: settings.location,
  };
});
