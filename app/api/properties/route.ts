import { NextRequest, NextResponse } from "next/server";

import { connectDB } from "@/lib/mongodb";
import Property from "@/models/Property";

import {
  createPropertySchema,
  propertyFiltersSchema,
} from "@/validations/property";

import type { PropertyData } from "@/types/property";

/* ========================================= */
/* FUNCIONES AUXILIARES                      */
/* ========================================= */

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function serializePublicProperty<T extends PropertyData>(property: T) {
  const { address, postalCode, location, publicLocation, ...rest } = property;

  return {
    ...rest,

    address: property.showExactLocation ? address : "",

    postalCode: property.showExactLocation ? postalCode : "",

    location: property.showExactLocation ? location : (publicLocation ?? null),
  };
}

/* ========================================= */
/* GET - OBTENER PROPIEDADES                 */
/* ========================================= */

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    const rawFilters = Object.fromEntries(searchParams.entries());

    const validation = propertyFiltersSchema.safeParse(rawFilters);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Los filtros enviados no son válidos",
          errors: validation.error.flatten().fieldErrors,
        },
        {
          status: 400,
        },
      );
    }

    const filters = validation.data;

    await connectDB();

    const query: Record<string, unknown> = {};

    const conditions: Record<string, unknown>[] = [];

    const isAdmin = filters.admin === true;

    /* VISIBILIDAD */

    if (!isAdmin) {
      query.active = true;
    } else if (filters.active !== undefined) {
      query.active = filters.active;
    }

    /* BÚSQUEDA GENERAL */

    if (filters.search) {
      const search = new RegExp(escapeRegex(filters.search), "i");

      const searchConditions: Record<string, unknown>[] = [
        { title: search },
        { description: search },
        { city: search },
        { neighborhood: search },
      ];

      if (isAdmin) {
        searchConditions.push({ address: search });
      } else {
        searchConditions.push({
          showExactLocation: true,
          address: search,
        });
      }

      conditions.push({
        $or: searchConditions,
      });
    }

    /* TIPO Y OPERACIÓN */

    if (filters.type) {
      query.type = filters.type;
    }

    if (filters.operation) {
      query.operation = filters.operation;
    }

    if (filters.currency) {
      query.currency = filters.currency;
    }

    if (filters.status) {
      query.status = filters.status;
    } else if (!isAdmin) {
      query.status = {
        $in: ["disponible", "reservada"],
      };
    }

    /* UBICACIÓN */

    if (filters.city) {
      query.city = new RegExp(`^${escapeRegex(filters.city)}$`, "i");
    }

    if (filters.province) {
      query.province = new RegExp(`^${escapeRegex(filters.province)}$`, "i");
    }

    if (filters.neighborhood) {
      query.neighborhood = new RegExp(
        `^${escapeRegex(filters.neighborhood)}$`,
        "i",
      );
    }

    /* PRECIO */

    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      const priceQuery: Record<string, number> = {};

      if (filters.minPrice !== undefined) {
        priceQuery.$gte = filters.minPrice;
      }

      if (filters.maxPrice !== undefined) {
        priceQuery.$lte = filters.maxPrice;
      }

      query.price = priceQuery;
      query.priceOnRequest = false;
    }

    /* CARACTERÍSTICAS */

    if (filters.rooms !== undefined) {
      query.rooms = {
        $gte: filters.rooms,
      };
    }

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

    if (filters.garages !== undefined) {
      query.garages = {
        $gte: filters.garages,
      };
    }

    /* SUPERFICIE */

    if (filters.minSurface !== undefined || filters.maxSurface !== undefined) {
      const surfaceQuery: Record<string, number> = {};

      if (filters.minSurface !== undefined) {
        surfaceQuery.$gte = filters.minSurface;
      }

      if (filters.maxSurface !== undefined) {
        surfaceQuery.$lte = filters.maxSurface;
      }

      query.surfaceTotal = surfaceQuery;
    }

    /* PROPIEDADES DESTACADAS */

    if (filters.featured !== undefined) {
      query.featured = filters.featured;
    }

    /* FILTRO GEOGRÁFICO */

    if (
      filters.north !== undefined &&
      filters.south !== undefined &&
      filters.east !== undefined &&
      filters.west !== undefined
    ) {
      const polygon = {
        type: "Polygon",
        coordinates: [
          [
            [filters.west, filters.south],
            [filters.east, filters.south],
            [filters.east, filters.north],
            [filters.west, filters.north],
            [filters.west, filters.south],
          ],
        ],
      };

      const geoQuery = {
        $geoWithin: {
          $geometry: polygon,
        },
      };

      if (isAdmin) {
        query.location = geoQuery;
      } else {
        conditions.push({
          $or: [
            {
              showExactLocation: true,
              location: geoQuery,
            },
            {
              showExactLocation: false,
              publicLocation: geoQuery,
            },
          ],
        });
      }
    }

    if (conditions.length > 0) {
      query.$and = conditions;
    }

    /* ORDENAMIENTO */

    let sort: Record<string, 1 | -1> = {
      createdAt: -1,
      _id: -1,
    };

    switch (filters.sort) {
      case "oldest":
        sort = {
          createdAt: 1,
          _id: 1,
        };
        break;

      case "price_asc":
        sort = {
          priceOnRequest: 1,
          price: 1,
          _id: 1,
        };
        break;

      case "price_desc":
        sort = {
          priceOnRequest: 1,
          price: -1,
          _id: -1,
        };
        break;

      case "surface_desc":
        sort = {
          surfaceTotal: -1,
          _id: -1,
        };
        break;

      case "most_viewed":
        sort = {
          views: -1,
          _id: -1,
        };
        break;
    }

    /* PAGINACIÓN */

    const page = filters.page;

    const limit = filters.limit;

    const skip = (page - 1) * limit;

    /* CONSULTAS */

    const [properties, total] = await Promise.all([
      Property.find(query).sort(sort).skip(skip).limit(limit).lean(),

      Property.countDocuments(query),
    ]);

    const totalPages = Math.ceil(total / limit);

    const data = isAdmin ? properties : properties.map(serializePublicProperty);

    return NextResponse.json(
      {
        success: true,

        data,

        pagination: {
          page,
          limit,
          total,
          totalPages,
          hasNextPage: page < totalPages,
          hasPreviousPage: page > 1,
        },
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error("Error al obtener propiedades:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Error al obtener las propiedades",
      },
      {
        status: 500,
      },
    );
  }
}

/* ========================================= */
/* POST - CREAR PROPIEDAD                    */
/* ========================================= */

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);

    const validation = createPropertySchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Los datos enviados no son válidos",
          errors: validation.error.flatten().fieldErrors,
        },
        {
          status: 400,
        },
      );
    }

    await connectDB();

    const data = validation.data;

    /* SELECCIONAR PORTADA AUTOMÁTICAMENTE */

    if (!data.mainImage && data.images.length > 0) {
      data.mainImage = data.images[0].url;
    }

    /* CREAR PROPIEDAD */

    const property = await Property.create(data);

    return NextResponse.json(
      {
        success: true,
        message: "Propiedad creada correctamente",
        data: property,
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    console.error("Error al crear propiedad:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Error al crear la propiedad",
      },
      {
        status: 500,
      },
    );
  }
}
