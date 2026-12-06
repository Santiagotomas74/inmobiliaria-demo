import { NextRequest, NextResponse } from "next/server";

import { z } from "zod";

import { connectDB } from "@/lib/mongodb";
import { connection } from "next/server";

import Property from "@/models/Property";

import {
  PROPERTY_TYPES,
  PROPERTY_OPERATIONS,
  PROPERTY_CURRENCIES,
  type PropertyStatus,
  type GeoLocation,
} from "@/types/property";

import type { PublicMapProperty } from "@/types/publicMap";

/* ========================================= */
/* CONFIGURACIÓN                             */
/* ========================================= */

const MAX_PROPERTIES = 1000;

const PUBLIC_STATUSES: PropertyStatus[] = ["disponible", "reservada"];

/* ========================================= */
/* VALIDACIÓN DE FILTROS                     */
/* ========================================= */

const filtersSchema = z
  .object({
    search: z.string().trim().max(150).optional(),

    type: z.enum(PROPERTY_TYPES).optional(),

    operation: z.enum(PROPERTY_OPERATIONS).optional(),

    currency: z.enum(PROPERTY_CURRENCIES).optional(),

    minPrice: z.coerce.number().finite().min(0).optional(),

    maxPrice: z.coerce.number().finite().min(0).optional(),

    bedrooms: z.coerce.number().int().min(0).optional(),

    bathrooms: z.coerce.number().int().min(0).optional(),

    minSurface: z.coerce.number().finite().min(0).optional(),
  })
  .superRefine((data, context) => {
    if (
      data.minPrice !== undefined &&
      data.maxPrice !== undefined &&
      data.minPrice > data.maxPrice
    ) {
      context.addIssue({
        code: "custom",
        path: ["maxPrice"],
        message: "El precio máximo debe ser mayor o igual al mínimo",
      });
    }

    if (
      (data.minPrice !== undefined || data.maxPrice !== undefined) &&
      !data.currency
    ) {
      context.addIssue({
        code: "custom",
        path: ["currency"],
        message: "Seleccioná una moneda para filtrar por precio",
      });
    }
  });

/* ========================================= */
/* ESCAPAR EXPRESIONES REGULARES             */
/* ========================================= */

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/* ========================================= */
/* VALIDAR COORDENADAS                       */
/* ========================================= */

function isValidLocation(
  location: GeoLocation | null | undefined,
): location is GeoLocation {
  if (
    !location ||
    location.type !== "Point" ||
    !Array.isArray(location.coordinates) ||
    location.coordinates.length !== 2
  ) {
    return false;
  }

  const [lng, lat] = location.coordinates;

  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

/* ========================================= */
/* OBTENER PROPIEDADES PARA EL MAPA          */
/* ========================================= */
export async function GET(request: NextRequest) {
  await connection();

  try {
    const params = Object.fromEntries(request.nextUrl.searchParams.entries());

    const validation = filtersSchema.safeParse(params);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,

          message:
            validation.error.issues[0]?.message ||
            "Los filtros ingresados no son válidos",
        },
        { status: 400 },
      );
    }

    const filters = validation.data;

    await connectDB();

    /* ========================================= */
    /* CONSTRUIR CONSULTA                        */
    /* ========================================= */

    const query: Record<string, unknown> = {
      active: true,

      status: {
        $in: PUBLIC_STATUSES,
      },

      $and: [
        {
          $or: [
            {
              showExactLocation: true,

              "location.coordinates.0": {
                $type: "number",
              },

              "location.coordinates.1": {
                $type: "number",
              },
            },
            {
              showExactLocation: {
                $ne: true,
              },

              "publicLocation.coordinates.0": {
                $type: "number",
              },

              "publicLocation.coordinates.1": {
                $type: "number",
              },
            },
          ],
        },
      ],
    };

    /* ========================================= */
    /* BÚSQUEDA                                  */
    /* ========================================= */

    if (filters.search) {
      const regex = new RegExp(escapeRegex(filters.search), "i");

      query.$or = [
        { title: regex },

        { city: regex },

        { province: regex },

        { neighborhood: regex },

        {
          showExactLocation: true,

          address: regex,
        },
      ];
    }

    if (filters.type) {
      query.type = filters.type;
    }

    if (filters.operation) {
      query.operation = filters.operation;
    }

    if (filters.currency) {
      query.currency = filters.currency;
    }

    /* ========================================= */
    /* PRECIO                                    */
    /* ========================================= */

    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      const price: Record<string, number> = {};

      if (filters.minPrice !== undefined) {
        price.$gte = filters.minPrice;
      }

      if (filters.maxPrice !== undefined) {
        price.$lte = filters.maxPrice;
      }

      query.price = price;

      query.priceOnRequest = false;
    }

    /* ========================================= */
    /* CARACTERÍSTICAS                           */
    /* ========================================= */

    if (filters.bedrooms !== undefined) {
      query.bedrooms = {
        $gte: filters.bedrooms,
      };
    }

    if (filters.bathrooms !== undefined) {
      query.bathrooms = {
        $gte: filters.bathrooms,
      };
    }

    if (filters.minSurface !== undefined) {
      query.surfaceTotal = {
        $gte: filters.minSurface,
      };
    }

    /* ========================================= */
    /* CONSULTAR MONGODB                         */
    /* ========================================= */

    const properties = await Property.find(query)
      .select(
        [
          "_id",
          "title",
          "type",
          "operation",
          "price",
          "currency",
          "priceOnRequest",
          "address",
          "city",
          "province",
          "neighborhood",
          "location",
          "publicLocation",
          "showExactLocation",
          "rooms",
          "bedrooms",
          "bathrooms",
          "garages",
          "surfaceTotal",
          "mainImage",
          "images",
          "status",
          "featured",
        ].join(" "),
      )
      .sort({
        featured: -1,
        createdAt: -1,
        _id: -1,
      })
      .limit(MAX_PROPERTIES + 1)
      .lean();

    /* ========================================= */
    /* CONSTRUIR RESPUESTA PÚBLICA               */
    /* ========================================= */

    const data: PublicMapProperty[] = [];

    for (const property of properties) {
      const location = property.showExactLocation
        ? property.location
        : property.publicLocation;

      if (!isValidLocation(location)) {
        continue;
      }

      data.push({
        _id: String(property._id),

        title: property.title,

        type: property.type,

        operation: property.operation,

        price: property.price,

        currency: property.currency,

        priceOnRequest: property.priceOnRequest,

        address: property.showExactLocation ? property.address : "",

        city: property.city,

        province: property.province,

        neighborhood: property.neighborhood,

        location: {
          type: "Point",

          coordinates: [location.coordinates[0], location.coordinates[1]],
        },

        rooms: property.rooms,

        bedrooms: property.bedrooms,

        bathrooms: property.bathrooms,

        garages: property.garages,

        surfaceTotal: property.surfaceTotal,

        mainImage: property.mainImage || property.images?.[0]?.url || "",

        status: property.status,

        featured: property.featured,
      });
    }

    const truncated = properties.length > MAX_PROPERTIES;

    const result = data.slice(0, MAX_PROPERTIES);

    return NextResponse.json({
      success: true,

      data: result,

      total: result.length,

      truncated,
    });
  } catch (error) {
    console.error("Error al obtener propiedades del mapa público:", error);

    return NextResponse.json(
      {
        success: false,

        message: "No se pudieron obtener las propiedades del mapa",
      },
      { status: 500 },
    );
  }
}
