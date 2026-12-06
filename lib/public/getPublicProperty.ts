import "server-only";

import { cache } from "react";

import mongoose from "mongoose";

import { connectDB } from "@/lib/mongodb";

import Property from "@/models/Property";

import type { PropertyStatus } from "@/types/property";

import type { PublicProperty } from "@/types/publicProperty";

import { serializePublicProperty } from "./serializePublicProperty";

const PUBLIC_STATUSES: PropertyStatus[] = ["disponible", "reservada"];

/* ========================================= */
/* OBTENER PROPIEDAD PÚBLICA                 */
/* ========================================= */

export const getPublicProperty = cache(
  async (id: string): Promise<PublicProperty | null> => {
    if (!mongoose.isObjectIdOrHexString(id)) {
      return null;
    }

    await connectDB();

    const property = await Property.findOne({
      _id: id,

      active: true,

      status: {
        $in: PUBLIC_STATUSES,
      },
    }).lean();

    if (!property) {
      return null;
    }

    return serializePublicProperty(property);
  },
);
