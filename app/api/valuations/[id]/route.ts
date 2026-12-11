import { NextRequest, NextResponse } from "next/server";

import mongoose from "mongoose";

import { connectDB } from "@/lib/mongodb";

import Valuation from "@/models/Valuation";

import {
  createValuationSchema,
  updateValuationSchema,
} from "@/validations/valuation";

import { serializeValuationAgendaEvent } from "@/lib/agenda/serializeAgendaEvent";

import { invalidateAgendaNotifications } from "@/lib/notifications/invalidateAgendaNotifications";

import { hasAgendaScheduleChanged } from "@/lib/notifications/hasAgendaScheduleChanged";

type Context = {
  params: Promise<{
    id: string;
  }>;
};

/* ========================================= */
/* OBTENER TASACIÓN POR ID                   */
/* ========================================= */

export async function GET(
  _request: NextRequest,

  { params }: Context,
) {
  try {
    const { id } = await params;

    if (!mongoose.isObjectIdOrHexString(id)) {
      return NextResponse.json(
        {
          success: false,

          message: "Identificador no válido",
        },
        { status: 400 },
      );
    }

    await connectDB();

    const valuation = await Valuation.findById(id).lean();

    if (!valuation) {
      return NextResponse.json(
        {
          success: false,

          message: "Tasación no encontrada",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,

      data: valuation,
    });
  } catch (error) {
    console.error("Error al obtener tasación:", error);

    return NextResponse.json(
      {
        success: false,

        message: "No se pudo obtener la tasación",
      },
      { status: 500 },
    );
  }
}

/* ========================================= */
/* ACTUALIZAR TASACIÓN                       */
/* ========================================= */

export async function PATCH(
  request: NextRequest,

  { params }: Context,
) {
  try {
    const { id } = await params;

    if (!mongoose.isObjectIdOrHexString(id)) {
      return NextResponse.json(
        {
          success: false,

          message: "Identificador no válido",
        },
        { status: 400 },
      );
    }

    const body = await request.json().catch(() => null);

    const validation = updateValuationSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,

          message:
            validation.error.issues[0]?.message ||
            "Los datos ingresados no son válidos",
        },
        { status: 400 },
      );
    }

    await connectDB();

    /* ===================================== */
    /* OBTENER TASACIÓN EXISTENTE            */
    /* ===================================== */

    const existingValuation = await Valuation.findById(id).lean();

    if (!existingValuation) {
      return NextResponse.json(
        {
          success: false,

          message: "Tasación no encontrada",
        },
        { status: 404 },
      );
    }

    /* ===================================== */
    /* EVENTO ANTERIOR DE AGENDA             */
    /* ===================================== */

    const previousAgendaEvent =
      serializeValuationAgendaEvent(existingValuation);

    const updateData = validation.data;

    /* ===================================== */
    /* ESTADO RESULTANTE                     */
    /* ===================================== */

    const resultingStatus = updateData.status ?? existingValuation.status;

    /* ===================================== */
    /* FECHA DE FINALIZACIÓN                 */
    /* ===================================== */

    if (resultingStatus === "completada") {
      updateData.completedAt =
        existingValuation.status === "completada" &&
        existingValuation.completedAt
          ? existingValuation.completedAt
          : new Date().toISOString();
    } else {
      updateData.completedAt = null;
    }

    /* ===================================== */
    /* VALIDAR DOCUMENTO RESULTANTE          */
    /* ===================================== */

    const mergedData = {
      ...existingValuation,

      ...updateData,
    };

    const mergedValidation = createValuationSchema.safeParse(mergedData);

    if (!mergedValidation.success) {
      return NextResponse.json(
        {
          success: false,

          message:
            mergedValidation.error.issues[0]?.message ||
            "Los datos ingresados no son válidos",
        },
        { status: 400 },
      );
    }

    /* ===================================== */
    /* ACTUALIZAR DOCUMENTO                  */
    /* ===================================== */

    const valuation = await Valuation.findByIdAndUpdate(
      id,
      {
        $set: updateData,
      },
      {
        new: true,

        runValidators: true,
      },
    ).lean();

    if (!valuation) {
      return NextResponse.json(
        {
          success: false,

          message: "Tasación no encontrada",
        },
        { status: 404 },
      );
    }

    /* ===================================== */
    /* EVENTO ACTUALIZADO DE AGENDA          */
    /* ===================================== */

    const currentAgendaEvent = serializeValuationAgendaEvent(valuation);

    /* ===================================== */
    /* INVALIDAR NOTIFICACIONES DE AGENDA    */
    /* ===================================== */

    if (
      hasAgendaScheduleChanged(
        previousAgendaEvent,

        currentAgendaEvent,
      )
    ) {
      await invalidateAgendaNotifications(
        `valuation-${valuation._id.toString()}`,
      );
    }

    /* ===================================== */
    /* RESPUESTA                             */
    /* ===================================== */

    return NextResponse.json({
      success: true,

      message: "Tasación actualizada correctamente",

      data: valuation,
    });
  } catch (error) {
    console.error("Error al actualizar tasación:", error);

    return NextResponse.json(
      {
        success: false,

        message: "No se pudo actualizar la tasación",
      },
      { status: 500 },
    );
  }
}

/* ========================================= */
/* ELIMINAR TASACIÓN                         */
/* ========================================= */

export async function DELETE(
  _request: NextRequest,

  { params }: Context,
) {
  try {
    const { id } = await params;

    if (!mongoose.isObjectIdOrHexString(id)) {
      return NextResponse.json(
        {
          success: false,

          message: "Identificador no válido",
        },
        { status: 400 },
      );
    }

    await connectDB();

    const valuation = await Valuation.findByIdAndDelete(id);

    if (!valuation) {
      return NextResponse.json(
        {
          success: false,

          message: "Tasación no encontrada",
        },
        { status: 404 },
      );
    }

    /* ===================================== */
    /* INVALIDAR NOTIFICACIONES DE AGENDA    */
    /* ===================================== */

    await invalidateAgendaNotifications(
      `valuation-${valuation._id.toString()}`,
    );

    /* ===================================== */
    /* RESPUESTA                             */
    /* ===================================== */

    return NextResponse.json({
      success: true,

      message: "Tasación eliminada correctamente",
    });
  } catch (error) {
    console.error("Error al eliminar tasación:", error);

    return NextResponse.json(
      {
        success: false,

        message: "No se pudo eliminar la tasación",
      },
      { status: 500 },
    );
  }
}
