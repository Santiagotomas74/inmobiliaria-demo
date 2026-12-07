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

  /* ===================================== */
  /* NORMALIZAR CONFIGURACIÓN WEB           */
  /* ===================================== */

  const website = {
    ...DEFAULT_SETTINGS.website,
    ...settings.website,
  };

  /* ===================================== */
  /* CONFIGURACIÓN PÚBLICA                  */
  /* ===================================== */

  return {
    general: settings.general,

    branding: {
      logo: {
        url: settings.branding.logo?.url ?? "",
      },

      favicon: {
        url: settings.branding.favicon?.url ?? "",
      },

      primaryColor: settings.branding.primaryColor,

      secondaryColor: settings.branding.secondaryColor,

      accentColor: settings.branding.accentColor,
    },

    contact: settings.contact,

    social: settings.social,

    website: {
      /* IMAGEN PRINCIPAL */

      heroTitle: website.heroTitle,

      heroSubtitle: website.heroSubtitle,

      heroImage: {
        url: website.heroImage?.url ?? "",
      },

      /* SOBRE NOSOTROS */

      aboutTitle: website.aboutTitle,

      aboutDescription: website.aboutDescription,

      aboutImage: {
        url: website.aboutImage?.url ?? "",
      },

      /* SEO */

      seoTitle: website.seoTitle,

      seoDescription: website.seoDescription,

      /* VISIBILIDAD */

      showFeaturedProperties: website.showFeaturedProperties,

      showPropertyMap: website.showPropertyMap,

      showWhatsAppButton: website.showWhatsAppButton,

      showValuationSection: website.showValuationSection,
    },

    location: settings.location,
  };
});
