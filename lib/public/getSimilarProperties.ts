import "server-only";

import { connectDB } from "@/lib/mongodb";

import Property from "@/models/Property";

import type { PropertyStatus } from "@/types/property";

import type { PublicProperty } from "@/types/publicProperty";

import { serializePublicProperty } from "./serializePublicProperty";

const PUBLIC_STATUSES: PropertyStatus[] = ["disponible", "reservada"];

/* ========================================= */
/* PROPIEDADES SIMILARES                     */
/* ========================================= */

export async function getSimilarProperties(
  property: PublicProperty,
): Promise<PublicProperty[]> {
  await connectDB();

  const baseQuery = {
    active: true,

    status: {
      $in: PUBLIC_STATUSES,
    },

    operation: property.operation,
  };

  /* ========================================= */
  /* MISMO TIPO Y CIUDAD                       */
  /* ========================================= */

  const exactMatches = await Property.find({
    ...baseQuery,

    _id: {
      $ne: property._id,
    },

    type: property.type,

    city: property.city,
  })
    .sort({
      featured: -1,

      createdAt: -1,
    })
    .limit(3)
    .lean();

  if (exactMatches.length >= 3) {
    return exactMatches.map(serializePublicProperty);
  }

  /* ========================================= */
  /* COMPLETAR CON PROPIEDADES DEL MISMO TIPO  */
  /* ========================================= */

  const excludedIds = [
    property._id,

    ...exactMatches.map((item) => String(item._id)),
  ];

  const additionalMatches = await Property.find({
    ...baseQuery,

    _id: {
      $nin: excludedIds,
    },

    type: property.type,
  })
    .sort({
      featured: -1,

      createdAt: -1,
    })
    .limit(3 - exactMatches.length)
    .lean();

  return [...exactMatches, ...additionalMatches].map(serializePublicProperty);
}
