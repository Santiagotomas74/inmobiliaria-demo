import { NextRequest, NextResponse } from "next/server";

import { revalidateTag } from "next/cache";

import { connectDB } from "@/lib/mongodb";

import Settings from "@/models/Settings";

import { DEFAULT_SETTINGS } from "@/config/defaultSettings";

import { settingsSchema } from "@/validations/settings";

/* ========================================= */
/* OBTENER CONFIGURACIÓN                     */
/* ========================================= */

export async function GET() {
  try {
    await connectDB();

    const settings = await Settings.findOne({
      key: "main",
    }).lean();

    return NextResponse.json({
      success: true,

      data: settings ?? {
        key: "main",
        ...DEFAULT_SETTINGS,
      },
    });
  } catch (error) {
    console.error("Error al obtener configuración:", error);

    return NextResponse.json(
      {
        success: false,

        message: "No se pudo obtener la configuración",
      },
      { status: 500 },
    );
  }
}

/* ========================================= */
/* GUARDAR CONFIGURACIÓN                     */
/* ========================================= */

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);

    const validation = settingsSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,

          message:
            validation.error.issues[0]?.message ||
            "La configuración ingresada no es válida",

          errors: validation.error.flatten(),
        },
        { status: 400 },
      );
    }

    await connectDB();

    const settings = await Settings.findOneAndUpdate(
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
    /* INVALIDAR CACHÉ DE METADATOS PÚBLICOS      */
    /* ========================================= */

    revalidateTag("public-settings-metadata", {
      expire: 0,
    });

    return NextResponse.json({
      success: true,

      message: "Configuración guardada correctamente",

      data: settings,
    });
  } catch (error) {
    console.error("Error al guardar configuración:", error);

    return NextResponse.json(
      {
        success: false,

        message: "No se pudo guardar la configuración",
      },
      { status: 500 },
    );
  }
}
