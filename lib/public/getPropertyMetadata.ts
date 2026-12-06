import "server-only";

import type { Metadata } from "next";

import { cacheLife, cacheTag } from "next/cache";

import { getPublicProperty } from "./getPublicProperty";

import {
  formatPropertyPrice,
  PROPERTY_TYPE_LABELS,
  PROPERTY_OPERATION_LABELS,
  getPropertyImage,
} from "@/components/public/properties/propertyUtils";

/* ========================================= */
/* METADATOS DE PROPIEDAD                    */
/* ========================================= */

export async function getPropertyMetadata(id: string): Promise<Metadata> {
  "use cache";

  cacheLife("minutes");

  cacheTag("public-properties-metadata");

  const property = await getPublicProperty(id);

  if (!property) {
    return {
      title: "Propiedad no disponible",

      robots: {
        index: false,

        follow: false,
      },
    };
  }

  const price = formatPropertyPrice(
    property.price,

    property.currency,

    property.priceOnRequest,
  );

  const description = (
    property.description?.trim() ||
    `${PROPERTY_TYPE_LABELS[property.type]} en ${PROPERTY_OPERATION_LABELS[property.operation].toLowerCase()} en ${property.city}, ${property.province}. ${price}.`
  ).slice(0, 160);

  const image = getPropertyImage(property);

  return {
    title: property.title,

    description,

    openGraph: {
      title: property.title,

      description,

      type: "website",

      locale: "es_AR",

      ...(image
        ? {
            images: [
              {
                url: image,

                alt: property.title,
              },
            ],
          }
        : {}),
    },

    twitter: {
      card: "summary_large_image",

      title: property.title,

      description,

      ...(image
        ? {
            images: [image],
          }
        : {}),
    },
  };
}
