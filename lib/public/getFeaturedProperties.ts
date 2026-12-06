import "server-only";

import { cache } from "react";

import { connectDB } from "@/lib/mongodb";

import Property from "@/models/Property";

import type { PropertyStatus } from "@/types/property";

import type { PublicProperty } from "@/types/publicProperty";

import { serializePublicProperty } from "./serializePublicProperty";

/* ========================================= */
/* ESTADOS PÚBLICOS                          */
/* ========================================= */

const PUBLIC_STATUSES: PropertyStatus[] = ["disponible", "reservada"];

/* ========================================= */
/* OBTENER PROPIEDADES DESTACADAS             */
/* ========================================= */

export const getFeaturedProperties = cache(
  async (limit = 6): Promise<PublicProperty[]> => {
    await connectDB();

    const safeLimit = Math.min(Math.max(1, Math.floor(limit)), 24);

    const properties = await Property.find({
      active: true,

      featured: true,

      status: {
        $in: PUBLIC_STATUSES,
      },
    })
      .sort({
        createdAt: -1,

        _id: -1,
      })
      .limit(safeLimit)
      .lean();

    return properties.map(serializePublicProperty);
  },
);
