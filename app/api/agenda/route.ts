import { NextRequest, NextResponse, connection } from "next/server";

import { connectDB } from "@/lib/mongodb";

import AgendaEventModel from "@/models/AgendaEvent";

import {
  agendaFiltersSchema,
  createAgendaEventSchema,
} from "@/validations/agenda";

import { getAgendaEvents } from "@/lib/agenda/getAgendaEvents";

import { serializeAgendaEvent } from "@/lib/agenda/serializeAgendaEvent";

import {
  resolveAgendaRelations,
  AgendaRelationError,
} from "@/lib/agenda/resolveAgendaRelations";

import type { AgendaEventsResponse, AgendaEventResponse } from "@/types/agenda";

/* ========================================= */
/* OBTENER EVENTOS                           */
/* ========================================= */

export async function GET(request: NextRequest) {
  await connection();

  try {
    const searchParams = Object.fromEntries(
      request.nextUrl.searchParams.entries(),
    );

    const validation = agendaFiltersSchema.safeParse(searchParams);

    if (!validation.success) {
      return NextResponse.json(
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

    const { events, stats } = await getAgendaEvents(validation.data);

    return NextResponse.json<AgendaEventsResponse>(
      {
        success: true,

        data: events,

        stats,
      },
      {
        status: 200,

        headers: {
          "Cache-Control": "private, no-store",
        },
      },
    );
  } catch (error) {
    console.error("Error al obtener agenda:", error);

    return NextResponse.json(
      {
        success: false,

        message: "No se pudieron obtener los compromisos",
      },
      {
        status: 500,
      },
    );
  }
}

/* ========================================= */
/* CREAR EVENTO                              */
/* ========================================= */

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);

    const validation = createAgendaEventSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json<AgendaEventResponse>(
        {
          success: false,

          message:
            validation.error.issues[0]?.message ||
            "Los datos ingresados no son válidos",
        },
        {
          status: 400,
        },
      );
    }

    await connectDB();

    const input = validation.data;

    /* ===================================== */
    /* RESOLVER RELACIONES                   */
    /* ===================================== */

    const relations = await resolveAgendaRelations({
      propertyId: input.propertyId,

      contactId: input.contactId,

      clientName: input.clientName,

      clientPhone: input.clientPhone,

      clientEmail: input.clientEmail,

      location: input.location,
    });

    /* ===================================== */
    /* CREAR DOCUMENTO                       */
    /* ===================================== */

    const event = await AgendaEventModel.create({
      ...input,

      ...relations,

      startDate: new Date(input.startDate),

      endDate: input.endDate ? new Date(input.endDate) : null,

      valuationId: null,

      completedAt: input.status === "completed" ? new Date() : null,
    });

    /* ===================================== */
    /* RESPUESTA                             */
    /* ===================================== */

    return NextResponse.json<AgendaEventResponse>(
      {
        success: true,

        message: "Compromiso registrado correctamente",

        data: serializeAgendaEvent(event.toObject()),
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    if (error instanceof AgendaRelationError) {
      return NextResponse.json<AgendaEventResponse>(
        {
          success: false,

          message: error.message,
        },
        {
          status: 400,
        },
      );
    }

    console.error("Error al crear compromiso:", error);

    return NextResponse.json<AgendaEventResponse>(
      {
        success: false,

        message: "No se pudo registrar el compromiso",
      },
      {
        status: 500,
      },
    );
  }
}
