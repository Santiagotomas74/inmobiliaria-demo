import { NextResponse } from "next/server";

import { connectDB } from "@/lib/mongodb";
import Property from "@/models/Property";

export async function GET() {
  try {
    await connectDB();

    const [statistics, recentProperties, byType, byCity] = await Promise.all([
      /* ESTADÍSTICAS GENERALES */

      Property.aggregate([
        {
          $group: {
            _id: null,

            total: {
              $sum: 1,
            },

            active: {
              $sum: {
                $cond: ["$active", 1, 0],
              },
            },

            inactive: {
              $sum: {
                $cond: ["$active", 0, 1],
              },
            },

            available: {
              $sum: {
                $cond: [{ $eq: ["$status", "disponible"] }, 1, 0],
              },
            },

            reserved: {
              $sum: {
                $cond: [{ $eq: ["$status", "reservada"] }, 1, 0],
              },
            },

            sold: {
              $sum: {
                $cond: [{ $eq: ["$status", "vendida"] }, 1, 0],
              },
            },

            rented: {
              $sum: {
                $cond: [{ $eq: ["$status", "alquilada"] }, 1, 0],
              },
            },

            forSale: {
              $sum: {
                $cond: [{ $eq: ["$operation", "venta"] }, 1, 0],
              },
            },

            forRent: {
              $sum: {
                $cond: [{ $eq: ["$operation", "alquiler"] }, 1, 0],
              },
            },

            temporaryRent: {
              $sum: {
                $cond: [
                  {
                    $eq: ["$operation", "alquiler_temporario"],
                  },
                  1,
                  0,
                ],
              },
            },

            featured: {
              $sum: {
                $cond: ["$featured", 1, 0],
              },
            },

            totalViews: {
              $sum: "$views",
            },
          },
        },
        {
          $project: {
            _id: 0,
          },
        },
      ]),

      /* ÚLTIMAS PROPIEDADES */

      Property.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select(
          "title type operation price currency priceOnRequest city status active featured mainImage createdAt",
        )
        .lean(),

      /* PROPIEDADES POR TIPO */

      Property.aggregate([
        {
          $group: {
            _id: "$type",
            total: {
              $sum: 1,
            },
          },
        },
        {
          $sort: {
            total: -1,
          },
        },
        {
          $project: {
            _id: 0,
            name: "$_id",
            total: 1,
          },
        },
      ]),

      /* PROPIEDADES POR LOCALIDAD */

      Property.aggregate([
        {
          $group: {
            _id: "$city",
            total: {
              $sum: 1,
            },
          },
        },
        {
          $sort: {
            total: -1,
          },
        },
        {
          $limit: 8,
        },
        {
          $project: {
            _id: 0,
            name: "$_id",
            total: 1,
          },
        },
      ]),
    ]);

    /* VALORES INICIALES */

    const stats = statistics[0] ?? {
      total: 0,
      active: 0,
      inactive: 0,
      available: 0,
      reserved: 0,
      sold: 0,
      rented: 0,
      forSale: 0,
      forRent: 0,
      temporaryRent: 0,
      featured: 0,
      totalViews: 0,
    };

    return NextResponse.json({
      success: true,

      data: {
        stats,
        recentProperties,
        byType,
        byCity,
      },
    });
  } catch (error) {
    console.error("Error al obtener estadísticas del dashboard:", error);

    return NextResponse.json(
      {
        success: false,
        message: "No se pudieron obtener las estadísticas",
      },
      {
        status: 500,
      },
    );
  }
}
