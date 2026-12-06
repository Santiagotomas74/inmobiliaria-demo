import { NextRequest, NextResponse } from "next/server";

import { connectDB } from "@/lib/mongodb";

import Property from "@/models/Property";

import type { PropertyStatus } from "@/types/property";

import { publicAnalyticsSchema } from "@/validations/analytics";

import { recordAnalyticsEvent } from "@/lib/analytics/recordAnalyticsEvent";

import { readJsonBody, JsonBodyError } from "@/lib/api/readJsonBody";

/* ========================================= */
/* CONFIGURACIÓN                             */
/* ========================================= */

const PUBLIC_STATUSES: PropertyStatus[] = ["disponible", "reservada"];

/* ========================================= */
/* REGISTRAR EVENTO PÚBLICO                   */
/* ========================================= */

export async function POST(request: NextRequest) {
  try {
    /* ===================================== */
    /* LEER SOLICITUD                        */
    /* ===================================== */

    const body = await readJsonBody(request, 4 * 1024);

    /* ===================================== */
    /* VALIDAR EVENTO                        */
    /* ===================================== */

    const validation = publicAnalyticsSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,

          message: "Evento inválido",
        },
        {
          status: 400,
        },
      );
    }

    const data = validation.data;

    /* ===================================== */
    /* CONECTAR BASE DE DATOS                */
    /* ===================================== */

    await connectDB();

    /* ===================================== */
    /* VERIFICAR PROPIEDAD                   */
    /* ===================================== */

    if (data.propertyId) {
      const property = await Property.exists({
        _id: data.propertyId,

        active: true,

        status: {
          $in: PUBLIC_STATUSES,
        },
      });

      if (!property) {
        return NextResponse.json(
          {
            success: false,

            message: "Propiedad no disponible",
          },
          {
            status: 404,
          },
        );
      }
    }

    /* ===================================== */
    /* REGISTRAR EVENTO                      */
    /* ===================================== */

    await recordAnalyticsEvent({
      event: data.event,

      propertyId: data.propertyId ?? null,

      sessionId: data.sessionId ?? null,

      source: data.source,
    });

    /* ===================================== */
    /* RESPUESTA                            */
    /* ===================================== */

    return NextResponse.json(
      {
        success: true,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    if (error instanceof JsonBodyError) {
      return NextResponse.json(
        {
          success: false,

          message: error.message,
        },
        {
          status: error.status,
        },
      );
    }

    console.error(
      "Error al registrar evento:",
      error instanceof Error ? error.name : "UnknownError",
    );

    return NextResponse.json(
      {
        success: false,

        message: "No se pudo registrar el evento",
      },
      {
        status: 500,
      },
    );
  }
}
