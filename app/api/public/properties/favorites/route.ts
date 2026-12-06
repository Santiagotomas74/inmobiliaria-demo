import { NextRequest, NextResponse } from "next/server";

import { z } from "zod";

import { connectDB } from "@/lib/mongodb";

import Property from "@/models/Property";

import type { PropertyStatus } from "@/types/property";

import { serializePublicProperty } from "@/lib/public/serializePublicProperty";

/* ========================================= */
/* CONFIGURACIÓN                             */
/* ========================================= */

const PUBLIC_STATUSES: PropertyStatus[] = ["disponible", "reservada"];

/* ========================================= */
/* VALIDACIÓN                                */
/* ========================================= */

const favoritesSchema = z.object({
  ids: z.array(z.string().regex(/^[a-f\d]{24}$/i)).max(100),
});

/* ========================================= */
/* OBTENER FAVORITOS                         */
/* ========================================= */

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);

    const validation = favoritesSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,

          message: "Los identificadores no son válidos.",
        },
        {
          status: 400,
        },
      );
    }

    const ids = Array.from(new Set(validation.data.ids));

    if (ids.length === 0) {
      return NextResponse.json({
        success: true,

        data: [],

        unavailableIds: [],
      });
    }

    await connectDB();

    const documents = await Property.find({
      _id: {
        $in: ids,
      },

      active: true,

      status: {
        $in: PUBLIC_STATUSES,
      },
    }).lean();

    const properties = documents.map(serializePublicProperty);

    const propertiesMap = new Map(
      properties.map((property) => [property._id, property]),
    );

    const orderedProperties = ids.flatMap((id) => {
      const property = propertiesMap.get(id);

      return property ? [property] : [];
    });

    const unavailableIds = ids.filter((id) => !propertiesMap.has(id));

    return NextResponse.json({
      success: true,

      data: orderedProperties,

      unavailableIds,
    });
  } catch (error) {
    console.error("Error al obtener favoritos:", error);

    return NextResponse.json(
      {
        success: false,

        message: "No se pudieron obtener las propiedades favoritas.",
      },
      {
        status: 500,
      },
    );
  }
}
