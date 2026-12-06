import { NextRequest, NextResponse } from "next/server";

import { z } from "zod";

import { connectDB } from "@/lib/mongodb";
import { connection } from "next/server";
import Property from "@/models/Property";

import {
  PROPERTY_TYPES,
  PROPERTY_OPERATIONS,
  PROPERTY_STATUSES,
} from "@/types/property";

/* ========================================= */
/* VALIDACIÓN DE FILTROS                     */
/* ========================================= */

const mapFiltersSchema = z.object({
  search: z.string().trim().max(150).optional(),

  type: z.enum(PROPERTY_TYPES).optional(),

  operation: z.enum(PROPERTY_OPERATIONS).optional(),

  status: z.enum(PROPERTY_STATUSES).optional(),

  active: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
});

/* ========================================= */
/* ESCAPAR EXPRESIONES REGULARES             */
/* ========================================= */

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/* ========================================= */
/* OBTENER PROPIEDADES DEL MAPA              */
/* ========================================= */

export async function GET(request: NextRequest) {
  await connection();

  try {
    const searchParams = Object.fromEntries(
      request.nextUrl.searchParams.entries(),
    );
    const validation = mapFiltersSchema.safeParse(searchParams);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Los filtros ingresados no son válidos",
        },
        { status: 400 },
      );
    }

    await connectDB();

    const filters = validation.data;

    const query: Record<string, unknown> = {
      "location.type": "Point",

      "location.coordinates.0": {
        $type: "number",
      },

      "location.coordinates.1": {
        $type: "number",
      },
    };

    /* ========================================= */
    /* BUSCADOR                                 */
    /* ========================================= */

    if (filters.search) {
      const regex = new RegExp(escapeRegex(filters.search), "i");

      query.$or = [
        { title: regex },
        { address: regex },
        { city: regex },
        { neighborhood: regex },
        { province: regex },
      ];
    }

    /* ========================================= */
    /* FILTROS                                  */
    /* ========================================= */

    if (filters.type) {
      query.type = filters.type;
    }

    if (filters.operation) {
      query.operation = filters.operation;
    }

    if (filters.status) {
      query.status = filters.status;
    }

    if (filters.active !== undefined) {
      query.active = filters.active;
    }

    /* ========================================= */
    /* CONSULTA A MONGODB                       */
    /* ========================================= */

    const properties = await Property.find(query)
      .select({
        _id: 1,

        title: 1,

        type: 1,

        operation: 1,

        currency: 1,

        price: 1,

        priceOnRequest: 1,

        address: 1,

        city: 1,

        province: 1,

        neighborhood: 1,

        location: 1,

        rooms: 1,

        bedrooms: 1,

        bathrooms: 1,

        surfaceTotal: 1,

        mainImage: 1,

        status: 1,

        featured: 1,

        active: 1,
      })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,

      data: properties,

      total: properties.length,
    });
  } catch (error) {
    console.error("Error al obtener propiedades del mapa:", error);

    return NextResponse.json(
      {
        success: false,

        message: "No se pudieron obtener las propiedades del mapa",
      },
      { status: 500 },
    );
  }
}
