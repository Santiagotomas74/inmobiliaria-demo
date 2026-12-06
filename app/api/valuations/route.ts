import { NextRequest, NextResponse } from "next/server";

import { connectDB } from "@/lib/mongodb";

import Valuation from "@/models/Valuation";

import {
  valuationFiltersSchema,
  createValuationSchema,
} from "@/validations/valuation";

import type { ValuationStats } from "@/types/valuation";

/* ========================================= */
/* ESCAPAR EXPRESIONES REGULARES             */
/* ========================================= */

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/* ========================================= */
/* OBTENER TASACIONES                        */
/* ========================================= */

export async function GET(request: NextRequest) {
  try {
    const params = Object.fromEntries(request.nextUrl.searchParams.entries());

    const validation = valuationFiltersSchema.safeParse(params);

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

    const query: Record<string, unknown> = {};

    /* BUSCADOR */

    if (filters.search) {
      const regex = new RegExp(escapeRegex(filters.search), "i");

      query.$or = [
        { name: regex },
        { email: regex },
        { phone: regex },
        { address: regex },
        { city: regex },
        { neighborhood: regex },
        { description: regex },
      ];
    }

    /* FILTROS */

    if (filters.status) {
      query.status = filters.status;
    }

    if (filters.propertyType) {
      query.propertyType = filters.propertyType;
    }

    if (filters.operation) {
      query.operation = filters.operation;
    }

    if (filters.isRead !== undefined) {
      query.isRead = filters.isRead;
    }

    /* PAGINACIÓN */

    const { page, limit } = filters;

    const skip = (page - 1) * limit;

    /* CONSULTAS A MONGODB */

    const [valuations, total, groupedStats, unread] = await Promise.all([
      Valuation.find(query)
        .sort({
          createdAt: -1,
          _id: -1,
        })
        .skip(skip)
        .limit(limit)
        .lean(),

      Valuation.countDocuments(query),

      Valuation.aggregate<{
        _id: string;
        count: number;
      }>([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),

      Valuation.countDocuments({
        isRead: false,
      }),
    ]);

    /* ESTADÍSTICAS GLOBALES */

    const counts = new Map(groupedStats.map((item) => [item._id, item.count]));

    const stats: ValuationStats = {
      total: groupedStats.reduce((sum, item) => sum + item.count, 0),

      pending: counts.get("pendiente") ?? 0,

      contacted: counts.get("contactada") ?? 0,

      scheduled: counts.get("visita_programada") ?? 0,

      evaluating: counts.get("en_evaluacion") ?? 0,

      completed: counts.get("completada") ?? 0,

      cancelled: counts.get("cancelada") ?? 0,

      unread,
    };

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      success: true,

      data: valuations,

      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },

      stats,
    });
  } catch (error) {
    console.error("Error al obtener tasaciones:", error);

    return NextResponse.json(
      {
        success: false,
        message: "No se pudieron obtener las tasaciones",
      },
      { status: 500 },
    );
  }
}

/* ========================================= */
/* CREAR TASACIÓN                            */
/* ========================================= */

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);

    const validation = createValuationSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,

          message:
            validation.error.issues[0]?.message ||
            "Los datos ingresados no son válidos",

          errors: validation.error.flatten(),
        },
        { status: 400 },
      );
    }

    await connectDB();

    const data = validation.data;

    /* FECHA DE FINALIZACIÓN */

    data.completedAt =
      data.status === "completada" ? new Date().toISOString() : null;

    const valuation = await Valuation.create(data);

    return NextResponse.json(
      {
        success: true,
        message: "Tasación registrada correctamente",
        data: valuation,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error al crear tasación:", error);

    return NextResponse.json(
      {
        success: false,
        message: "No se pudo registrar la tasación",
      },
      { status: 500 },
    );
  }
}
