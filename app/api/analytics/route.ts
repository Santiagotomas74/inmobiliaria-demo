import { NextRequest, NextResponse, connection } from "next/server";

import { analyticsFiltersSchema } from "@/validations/analytics";

import { getAnalyticsDashboard } from "@/lib/analytics/getAnalyticsDashboard";

import type { AnalyticsDashboardResponse } from "@/types/analytics";

/* ========================================= */
/* OBTENER ESTADÍSTICAS                       */
/* ========================================= */

export async function GET(request: NextRequest) {
  await connection();

  try {
    /* ===================================== */
    /* OBTENER FILTROS                       */
    /* ===================================== */

    const searchParams = Object.fromEntries(
      request.nextUrl.searchParams.entries(),
    );

    /* ===================================== */
    /* VALIDAR FILTROS                      */
    /* ===================================== */

    const validation = analyticsFiltersSchema.safeParse(searchParams);

    if (!validation.success) {
      return NextResponse.json<AnalyticsDashboardResponse>(
        {
          success: false,

          message:
            validation.error.issues[0]?.message ||
            "Los filtros ingresados no son válidos",
        },
        {
          status: 400,
        },
      );
    }

    const { period, propertyId } = validation.data;

    /* ===================================== */
    /* OBTENER ESTADÍSTICAS                  */
    /* ===================================== */

    const data = await getAnalyticsDashboard(period, propertyId?.toLowerCase());

    /* ===================================== */
    /* RESPUESTA                            */
    /* ===================================== */

    return NextResponse.json<AnalyticsDashboardResponse>(
      {
        success: true,
        data,
      },
      {
        status: 200,

        headers: {
          "Cache-Control": "private, no-store",
        },
      },
    );
  } catch (error) {
    console.error("Error al obtener estadísticas:", error);

    return NextResponse.json<AnalyticsDashboardResponse>(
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
