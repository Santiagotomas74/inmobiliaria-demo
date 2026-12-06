import { NextRequest, NextResponse } from "next/server";

import { revalidateTag } from "next/cache";

import { connectDB } from "@/lib/mongodb";

import Institutional from "@/models/Institutional";

import { DEFAULT_INSTITUTIONAL } from "@/config/defaultInstitutional";

import { institutionalSchema } from "@/validations/institutional";

/* ========================================= */
/* OBTENER CONFIGURACIÓN                     */
/* ========================================= */

export async function GET() {
  try {
    await connectDB();

    const institutional = await Institutional.findOne({
      key: "main",
    }).lean();

    return NextResponse.json({
      success: true,

      data: institutional ?? {
        key: "main",

        ...structuredClone(DEFAULT_INSTITUTIONAL),
      },
    });
  } catch (error) {
    console.error("Error al obtener contenido institucional:", error);

    return NextResponse.json(
      {
        success: false,

        message: "No se pudo obtener el contenido institucional.",
      },
      {
        status: 500,
      },
    );
  }
}

/* ========================================= */
/* ACTUALIZAR CONFIGURACIÓN                  */
/* ========================================= */

export async function PUT(request: NextRequest) {
  try {
    /* ========================================= */
    /* VALIDAR DATOS                             */
    /* ========================================= */

    const body = await request.json().catch(() => null);

    const validation = institutionalSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,

          message:
            validation.error.issues[0]?.message ||
            "Los datos ingresados no son válidos.",

          errors: validation.error.issues,
        },
        {
          status: 400,
        },
      );
    }

    /* ========================================= */
    /* CONECTAR MONGODB                          */
    /* ========================================= */

    await connectDB();

    /* ========================================= */
    /* GUARDAR CONFIGURACIÓN                     */
    /* ========================================= */

    const institutional = await Institutional.findOneAndUpdate(
      {
        key: "main",
      },
      {
        $set: validation.data,
      },
      {
        new: true,

        upsert: true,

        runValidators: true,

        setDefaultsOnInsert: true,
      },
    ).lean();

    /* ========================================= */
    /* INVALIDAR CACHÉ                           */
    /* ========================================= */

    revalidateTag("public-institutional", {
      expire: 0,
    });

    /* ========================================= */
    /* RESPUESTA                                 */
    /* ========================================= */

    return NextResponse.json({
      success: true,

      message: "Contenido institucional actualizado correctamente.",

      data: institutional,
    });
  } catch (error) {
    console.error("Error al actualizar contenido institucional:", error);

    return NextResponse.json(
      {
        success: false,

        message: "No se pudo actualizar el contenido institucional.",
      },
      {
        status: 500,
      },
    );
  }
}
