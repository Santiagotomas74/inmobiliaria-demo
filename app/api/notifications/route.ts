import { NextRequest, NextResponse, connection } from "next/server";

import { connectDB } from "@/lib/mongodb";

import Notification from "@/models/Notification";

import { notificationFiltersSchema } from "@/validations/notification";

import { generateAgendaNotifications } from "@/lib/notifications/generateAgendaNotifications";

/* ========================================= */
/* OBTENER NOTIFICACIONES                    */
/* ========================================= */

export async function GET(request: NextRequest) {
  await connection();

  try {
    /* ===================================== */
    /* VALIDAR FILTROS                       */
    /* ===================================== */

    const params = Object.fromEntries(request.nextUrl.searchParams.entries());

    const validation = notificationFiltersSchema.safeParse(params);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,

          message:
            validation.error.issues[0]?.message || "Los filtros no son válidos",
        },
        {
          status: 400,
        },
      );
    }

    const { page, limit, isRead, type, module } = validation.data;

    await connectDB();

    /* ===================================== */
    /* SINCRONIZAR AGENDA                    */
    /* ===================================== */

    await generateAgendaNotifications();

    /* ===================================== */
    /* FILTRO DE NOTIFICACIONES VISIBLES     */
    /* ===================================== */

    const activeQuery = {
      deletedAt: null,
    };

    /* ===================================== */
    /* CONSTRUIR FILTROS                     */
    /* ===================================== */

    const query = {
      ...activeQuery,

      ...(isRead !== undefined ? { isRead } : {}),

      ...(type ? { type } : {}),

      ...(module ? { module } : {}),
    };

    const skip = (page - 1) * limit;

    /* ===================================== */
    /* CONSULTAR BASE DE DATOS               */
    /* ===================================== */

    const [
      notifications,
      filteredTotal,
      globalTotal,
      unread,
      contacts,
      valuations,
      agenda,
      system,
    ] = await Promise.all([
      Notification.find(query)
        .select("-deletedAt")
        .sort({
          createdAt: -1,

          _id: -1,
        })
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),

      Notification.countDocuments(query),

      Notification.countDocuments(activeQuery),

      Notification.countDocuments({
        ...activeQuery,

        isRead: false,
      }),

      Notification.countDocuments({
        ...activeQuery,

        module: "contacts",
      }),

      Notification.countDocuments({
        ...activeQuery,

        module: "valuations",
      }),

      Notification.countDocuments({
        ...activeQuery,

        module: "agenda",
      }),

      Notification.countDocuments({
        ...activeQuery,

        module: "system",
      }),
    ]);

    /* ===================================== */
    /* PAGINACIÓN                            */
    /* ===================================== */

    const totalPages = Math.ceil(filteredTotal / limit);

    /* ===================================== */
    /* RESPUESTA                             */
    /* ===================================== */

    return NextResponse.json(
      {
        success: true,

        data: notifications,

        stats: {
          total: globalTotal,

          unread,

          read: globalTotal - unread,

          contacts,

          valuations,

          agenda,

          system,
        },

        pagination: {
          page,

          limit,

          total: filteredTotal,

          totalPages,

          hasNextPage: page < totalPages,

          hasPreviousPage: page > 1,
        },
      },
      {
        headers: {
          "Cache-Control": "private, no-store",
        },
      },
    );
  } catch (error) {
    console.error(
      "Error al obtener notificaciones:",
      error instanceof Error ? error.name : "UnknownError",
    );

    return NextResponse.json(
      {
        success: false,

        message: "No se pudieron obtener las notificaciones",
      },
      {
        status: 500,
      },
    );
  }
}
