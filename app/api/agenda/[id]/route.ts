import { NextRequest, NextResponse, connection } from "next/server";

import mongoose from "mongoose";

import { connectDB } from "@/lib/mongodb";

import { invalidateAgendaNotifications } from "@/lib/notifications/invalidateAgendaNotifications";

import { hasAgendaScheduleChanged } from "@/lib/notifications/hasAgendaScheduleChanged";
import AgendaEventModel from "@/models/AgendaEvent";
import Valuation from "@/models/Valuation";

import {
  createAgendaEventSchema,
  updateAgendaEventSchema,
} from "@/validations/agenda";

import {
  serializeAgendaEvent,
  serializeValuationAgendaEvent,
} from "@/lib/agenda/serializeAgendaEvent";

import {
  resolveAgendaRelations,
  AgendaRelationError,
} from "@/lib/agenda/resolveAgendaRelations";

import type { AgendaEventResponse } from "@/types/agenda";

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

/* ========================================= */
/* RESPUESTA DE ERROR                        */
/* ========================================= */

function errorResponse(message: string, status: number) {
  return NextResponse.json<AgendaEventResponse>(
    {
      success: false,

      message,
    },
    {
      status,
    },
  );
}

/* ========================================= */
/* OBTENER EVENTO                            */
/* ========================================= */

export async function GET(_request: NextRequest, { params }: RouteContext) {
  await connection();

  try {
    const { id } = await params;

    const isValuation = id.startsWith("valuation-");

    const documentId = isValuation ? id.slice("valuation-".length) : id;

    if (!mongoose.isObjectIdOrHexString(documentId)) {
      return errorResponse("Identificador inválido", 400);
    }

    await connectDB();

    /* ===================================== */
    /* EVENTO DE TASACIÓN                    */
    /* ===================================== */

    if (isValuation) {
      const valuation = await Valuation.findById(documentId).lean();

      if (!valuation) {
        return errorResponse("La tasación no existe", 404);
      }

      const event = serializeValuationAgendaEvent(valuation);

      if (!event) {
        return errorResponse(
          "La tasación no tiene una visita registrada en la agenda",
          404,
        );
      }

      return NextResponse.json<AgendaEventResponse>(
        {
          success: true,

          data: event,
        },
        {
          headers: {
            "Cache-Control": "private, no-store",
          },
        },
      );
    }

    /* ===================================== */
    /* EVENTO MANUAL                         */
    /* ===================================== */

    const event = await AgendaEventModel.findById(documentId).lean();

    if (!event) {
      return errorResponse("El compromiso no existe", 404);
    }

    return NextResponse.json<AgendaEventResponse>(
      {
        success: true,

        data: serializeAgendaEvent(event),
      },
      {
        headers: {
          "Cache-Control": "private, no-store",
        },
      },
    );
  } catch (error) {
    console.error("Error al obtener compromiso:", error);

    return errorResponse("No se pudo obtener el compromiso", 500);
  }
}

/* ========================================= */
/* ACTUALIZAR EVENTO                         */
/* ========================================= */

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params;

    if (id.startsWith("valuation-")) {
      return errorResponse(
        "Las visitas de tasaciones deben modificarse desde el módulo de Tasaciones",
        409,
      );
    }

    if (!mongoose.isObjectIdOrHexString(id)) {
      return errorResponse("Identificador inválido", 400);
    }

    /* ===================================== */
    /* VALIDAR ACTUALIZACIÓN                 */
    /* ===================================== */

    const body = await request.json().catch(() => null);

    const validation = updateAgendaEventSchema.safeParse(body);

    if (!validation.success) {
      return errorResponse(
        validation.error.issues[0]?.message ||
          "Los datos ingresados no son válidos",
        400,
      );
    }

    await connectDB();

    /* ===================================== */
    /* OBTENER EVENTO EXISTENTE              */
    /* ===================================== */

    const existing = await AgendaEventModel.findById(id).lean();

    if (!existing) {
      return errorResponse("El compromiso no existe", 404);
    }

    const current = serializeAgendaEvent(existing);

    /* ===================================== */
    /* COMBINAR DATOS                        */
    /* ===================================== */

    const merged = {
      title: current.title,

      description: current.description,

      type: current.type,

      status: current.status,

      priority: current.priority,

      startDate: current.startDate,

      endDate: current.endDate,

      allDay: current.allDay,

      clientName: current.clientName,

      clientPhone: current.clientPhone,

      clientEmail: current.clientEmail,

      location: current.location,

      propertyId: current.propertyId,

      notes: current.notes,

      source: current.source,

      contactId: current.contactId,

      ...validation.data,
    };

    /* ===================================== */
    /* VALIDAR EVENTO COMPLETO               */
    /* ===================================== */

    const fullValidation = createAgendaEventSchema.safeParse(merged);

    if (!fullValidation.success) {
      return errorResponse(
        fullValidation.error.issues[0]?.message ||
          "El compromiso contiene datos inválidos",
        400,
      );
    }

    const input = fullValidation.data;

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
    /* FECHA DE FINALIZACIÓN                 */
    /* ===================================== */

    const completedAt =
      input.status === "completed"
        ? (existing.completedAt ?? new Date())
        : null;

    /* ===================================== */
    /* ACTUALIZAR DOCUMENTO                  */
    /* ===================================== */

    const { source: _source, ...editableFields } = input;

    const updated = await AgendaEventModel.findByIdAndUpdate(
      id,
      {
        $set: {
          ...editableFields,

          ...relations,

          startDate: new Date(input.startDate),

          endDate: input.endDate ? new Date(input.endDate) : null,

          completedAt,
        },
      },
      {
        new: true,

        runValidators: true,
      },
    ).lean();

    if (!updated) {
      return errorResponse("El compromiso no existe", 404);
    }

    /* ===================================== */
    /* SERIALIZAR EVENTO ACTUALIZADO          */
    /* ===================================== */

    const updatedEvent = serializeAgendaEvent(updated);

    /* ===================================== */
    /* INVALIDAR RECORDATORIOS ANTERIORES    */
    /* ===================================== */

    if (hasAgendaScheduleChanged(current, updatedEvent)) {
      await invalidateAgendaNotifications(updatedEvent._id);
    }

    /* ===================================== */
    /* RESPUESTA                             */
    /* ===================================== */

    return NextResponse.json<AgendaEventResponse>({
      success: true,

      message: "Compromiso actualizado correctamente",

      data: updatedEvent,
    });
  } catch (error) {
    if (error instanceof AgendaRelationError) {
      return errorResponse(error.message, 400);
    }

    console.error("Error al actualizar compromiso:", error);

    return errorResponse("No se pudo actualizar el compromiso", 500);
  }
}

/* ========================================= */
/* ELIMINAR EVENTO                           */
/* ========================================= */

export async function DELETE(
  _request: NextRequest,

  { params }: RouteContext,
) {
  try {
    const { id } = await params;

    if (id.startsWith("valuation-")) {
      return errorResponse(
        "Las visitas de tasaciones deben gestionarse desde el módulo de Tasaciones",
        409,
      );
    }

    if (!mongoose.isObjectIdOrHexString(id)) {
      return errorResponse("Identificador inválido", 400);
    }

    await connectDB();

    const deleted = await AgendaEventModel.findByIdAndDelete(id);

    if (!deleted) {
      return errorResponse("El compromiso no existe", 404);
    }

    /* ===================================== */
    /* INVALIDAR NOTIFICACIONES              */
    /* ===================================== */

    await invalidateAgendaNotifications(deleted._id.toString());

    /* ===================================== */
    /* RESPUESTA                             */
    /* ===================================== */

    return NextResponse.json<AgendaEventResponse>({
      success: true,

      message: "Compromiso eliminado correctamente",
    });
  } catch (error) {
    console.error("Error al eliminar compromiso:", error);

    return errorResponse("No se pudo eliminar el compromiso", 500);
  }
}
