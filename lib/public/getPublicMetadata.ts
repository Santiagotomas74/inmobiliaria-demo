import "server-only";

import type { Metadata } from "next";

import { cacheLife, cacheTag } from "next/cache";

import { getPublicSettings } from "./getPublicSettings";

/* ========================================= */
/* METADATOS PÚBLICOS                         */
/* ========================================= */

export async function getPublicMetadata(): Promise<Metadata> {
  "use cache";

  cacheLife("minutes");

  cacheTag("public-settings-metadata");

  const settings = await getPublicSettings();

  const businessName = settings.general.businessName || "Inmobiliaria";

  const title = settings.website.seoTitle || businessName;

  const description =
    settings.website.seoDescription ||
    settings.general.description ||
    "Encontrá tu próxima propiedad.";

  return {
    title: {
      default: title,

      template: `%s | ${businessName}`,
    },

    description,

    ...(settings.branding.favicon.url
      ? {
          icons: {
            icon: settings.branding.favicon.url,
          },
        }
      : {}),

    openGraph: {
      title,

      description,

      siteName: businessName,

      locale: "es_AR",

      type: "website",

      ...(settings.website.heroImage.url
        ? {
            images: [
              {
                url: settings.website.heroImage.url,
              },
            ],
          }
        : {}),
    },
  };
}
