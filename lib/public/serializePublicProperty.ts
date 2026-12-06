import "server-only";

import type { PropertyData } from "@/types/property";

import type { PublicProperty } from "@/types/publicProperty";

type PropertyDocument = PropertyData & {
  _id: unknown;

  createdAt: Date | string;
};

/* ========================================= */
/* SERIALIZAR PROPIEDAD PÚBLICA              */
/* ========================================= */

export function serializePublicProperty(
  property: PropertyDocument,
): PublicProperty {
  const location = property.showExactLocation
    ? property.location
    : (property.publicLocation ?? null);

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

    images: (property.images ?? []).map((image) => ({
      url: image.url,
    })),

    mainImage: property.mainImage,

    videoUrl: property.videoUrl,

    virtualTourUrl: property.virtualTourUrl,

    status: property.status,

    featured: property.featured,

    createdAt: new Date(property.createdAt).toISOString(),
  };
}
