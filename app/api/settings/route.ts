import { NextRequest, NextResponse, connection } from "next/server";

import { revalidateTag } from "next/cache";

import { connectDB } from "@/lib/mongodb";

import Settings from "@/models/Settings";

import { DEFAULT_SETTINGS } from "@/config/defaultSettings";

import { settingsSchema } from "@/validations/settings";

import type { SettingsData } from "@/types/settings";

/* ========================================= */
/* NORMALIZAR CONFIGURACIÓN                  */
/* ========================================= */

function normalizeSettings<T extends SettingsData>(settings: T) {
  return {
    ...settings,

    website: {
      ...DEFAULT_SETTINGS.website,

      ...settings.website,

      heroImage: {
        url: settings.website?.heroImage?.url ?? "",

        publicId: settings.website?.heroImage?.publicId ?? "",
      },

      aboutImage: {
        url: settings.website?.aboutImage?.url ?? "",

        publicId: settings.website?.aboutImage?.publicId ?? "",
      },
    },
  };
}

/* ========================================= */
/* OBTENER CONFIGURACIÓN                     */
/* ========================================= */

export async function GET() {
  await connection();

  try {
    await connectDB();

    const settings = await Settings.findOne({
      key: "main",
    }).lean();

    const data = normalizeSettings(
      settings ?? {
        key: "main" as const,

        ...DEFAULT_SETTINGS,
      },
    );

    return NextResponse.json({
      success: true,

      data,
    });
  } catch (error) {
    console.error("Error al obtener configuración:", error);

    return NextResponse.json(
      {
        success: false,

        message: "No se pudo obtener la configuración",
      },
      {
        status: 500,
      },
    );
  }
}

/* ========================================= */
/* GUARDAR CONFIGURACIÓN                     */
/* ========================================= */

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);

    /* ===================================== */
    /* VALIDAR CONFIGURACIÓN                 */
    /* ===================================== */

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
        {
          status: 400,
        },
      );
    }

    await connectDB();

    /* ===================================== */
    /* COMPATIBILIDAD CON VERSIONES ANTERIORES */
    /* ===================================== */

    const aboutImageProvided = body?.website?.aboutImage !== undefined;

    const { aboutImage, ...websiteWithoutAboutImage } = validation.data.website;

    const updateData = aboutImageProvided
      ? validation.data
      : {
          general: validation.data.general,

          branding: validation.data.branding,

          contact: validation.data.contact,

          social: validation.data.social,

          location: validation.data.location,

          ...Object.fromEntries(
            Object.entries(websiteWithoutAboutImage).map(([key, value]) => [
              `website.${key}`,
              value,
            ]),
          ),
        };

    /* ===================================== */
    /* ACTUALIZAR CONFIGURACIÓN               */
    /* ===================================== */

    const settings = await Settings.findOneAndUpdate(
      {
        key: "main",
      },
      {
        $set: updateData,
      },
      {
        new: true,

        upsert: true,

        runValidators: true,

        setDefaultsOnInsert: true,
      },
    ).lean();

    if (!settings) {
      throw new Error("No se pudo recuperar la configuración guardada");
    }

    /* ===================================== */
    /* INVALIDAR CACHÉ DE METADATOS PÚBLICOS  */
    /* ===================================== */

    revalidateTag("public-settings-metadata", {
      expire: 0,
    });

    /* ===================================== */
    /* RESPUESTA                             */
    /* ===================================== */

    return NextResponse.json({
      success: true,

      message: "Configuración guardada correctamente",

      data: normalizeSettings(settings),
    });
  } catch (error) {
    console.error("Error al guardar configuración:", error);

    return NextResponse.json(
      {
        success: false,

        message: "No se pudo guardar la configuración",
      },
      {
        status: 500,
      },
    );
  }
}
