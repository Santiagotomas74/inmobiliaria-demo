import "server-only";

import type { PropertyData } from "@/types/property";

import type { PublicProperty } from "@/types/publicProperty";

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

type PropertyDocument = PropertyData & {
  _id: unknown;

  createdAt: Date | string;
};

/* ========================================= */
/* NORMALIZAR URL                            */
/* ========================================= */

function normalizeImageUrl(value: unknown): string {
  if (typeof value !== "string") {
    return "";
  }

  const normalized = value.trim();

  if (!normalized) {
    return "";
  }

  try {
    const url = new URL(normalized);

    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return "";
    }

    return normalized;
  } catch {
    return "";
  }
}

/* ========================================= */
/* SERIALIZAR PROPIEDAD PÚBLICA              */
/* ========================================= */

export function serializePublicProperty(
  property: PropertyDocument,
): PublicProperty {
  /* ======================================= */
  /* UBICACIÓN                               */
  /* ======================================= */

  const location = property.showExactLocation
    ? property.location
    : (property.publicLocation ?? null);

  /* ======================================= */
  /* NORMALIZAR FOTOGRAFÍAS                  */
  /* ======================================= */

  const originalMainImage = normalizeImageUrl(property.mainImage);

  const imageUrls = (property.images ?? [])
    .map((image) => normalizeImageUrl(image?.url))
    .filter(Boolean);

  const uniqueImages = Array.from(
    new Set([originalMainImage, ...imageUrls].filter(Boolean)),
  );

  /* ======================================= */
  /* IMAGEN PRINCIPAL                        */
  /* ======================================= */

  const mainImage = originalMainImage || uniqueImages[0] || "";

  /* ======================================= */
  /* RESPUESTA PÚBLICA                       */
  /* ======================================= */

  return {
    _id: String(property._id),

    title: property.title,

    description: property.description,

    type: property.type,

    operation: property.operation,

    price: property.price,

    currency: property.currency,

    expenses: property.expenses,

    priceOnRequest: property.priceOnRequest,

    address: property.showExactLocation ? property.address : "",

    city: property.city,

    province: property.province,

    neighborhood: property.neighborhood,

    location: location
      ? {
          type: "Point",

          coordinates: [location.coordinates[0], location.coordinates[1]],
        }
      : null,

    rooms: property.rooms,

    bedrooms: property.bedrooms,

    bathrooms: property.bathrooms,

    garages: property.garages,

    surfaceTotal: property.surfaceTotal,

    surfaceCovered: property.surfaceCovered,

    surfaceUncovered: property.surfaceUncovered,

    age: property.age,

    floors: property.floors,

    condition: property.condition,

    amenities: property.amenities ?? [],

    services: property.services ?? [],

    /* MULTIMEDIA */

    images: uniqueImages.map((url) => ({
      url,
    })),

    mainImage,

    videoUrl: property.videoUrl,

    virtualTourUrl: property.virtualTourUrl,

    /* ESTADO */

    status: property.status,

    featured: property.featured,

    createdAt: new Date(property.createdAt).toISOString(),
  };
}
