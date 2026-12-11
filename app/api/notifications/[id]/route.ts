import { NextRequest, NextResponse } from "next/server";

import mongoose from "mongoose";

import { connectDB } from "@/lib/mongodb";

import Notification from "@/models/Notification";

import { updateNotificationSchema } from "@/validations/notification";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

/* ========================================= */
/* ACTUALIZAR NOTIFICACIÓN                   */
/* ========================================= */

export async function PATCH(
  request: NextRequest,

  { params }: Props,
) {
  try {
    const { id } = await params;

    if (!mongoose.isObjectIdOrHexString(id)) {
      return NextResponse.json(
        {
          success: false,

          message: "Identificador inválido",
        },
        {
          status: 400,
        },
      );
    }

    const body = await request.json().catch(() => null);

    const validation = updateNotificationSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,

          message:
            validation.error.issues[0]?.message ||
            "Los datos enviados no son válidos",
        },
        {
          status: 400,
        },
      );
    }

    await connectDB();

    const { isRead } = validation.data;

    const notification = await Notification.findOneAndUpdate(
      {
        _id: id,

        deletedAt: null,
      },
      {
        $set: {
          isRead,

          readAt: isRead ? new Date() : null,
        },
      },
      {
        new: true,

        runValidators: true,
      },
    )
      .select("-deletedAt")
      .lean();

    if (!notification) {
      return NextResponse.json(
        {
          success: false,

          message: "Notificación no encontrada",
        },
        {
          status: 404,
        },
      );
    }

    return NextResponse.json({
      success: true,

      data: notification,

      message: isRead
        ? "Notificación marcada como leída"
        : "Notificación marcada como no leída",
    });
  } catch (error) {
    console.error(
      "Error al actualizar notificación:",
      error instanceof Error ? error.name : "UnknownError",
    );

    return NextResponse.json(
      {
        success: false,

        message: "No se pudo actualizar la notificación",
      },
      {
        status: 500,
      },
    );
  }
}

/* ========================================= */
/* ELIMINAR NOTIFICACIÓN                     */
/* ========================================= */

export async function DELETE(
  _request: NextRequest,

  { params }: Props,
) {
  try {
    const { id } = await params;

    if (!mongoose.isObjectIdOrHexString(id)) {
      return NextResponse.json(
        {
          success: false,

          message: "Identificador inválido",
        },
        {
          status: 400,
        },
      );
    }

    await connectDB();

    const notification = await Notification.findOneAndUpdate(
      {
        _id: id,

        deletedAt: null,
      },
      {
        $set: {
          deletedAt: new Date(),
        },
      },
      {
        new: true,

        runValidators: true,
      },
    );

    if (!notification) {
      return NextResponse.json(
        {
          success: false,

          message: "Notificación no encontrada",
        },
        {
          status: 404,
        },
      );
    }

    return NextResponse.json({
      success: true,

      message: "Notificación eliminada correctamente",
    });
  } catch (error) {
    console.error(
      "Error al eliminar notificación:",
      error instanceof Error ? error.name : "UnknownError",
    );

    return NextResponse.json(
      {
        success: false,

        message: "No se pudo eliminar la notificación",
      },
      {
        status: 500,
      },
    );
  }
}
