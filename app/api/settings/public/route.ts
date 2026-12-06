import { NextResponse } from "next/server";

import { getPublicSettings } from "@/lib/public/getPublicSettings";

export async function GET() {
  try {
    const settings = await getPublicSettings();

    return NextResponse.json({
      success: true,
      data: settings,
    });
  } catch (error) {
    console.error("Error al obtener configuración pública:", error);

    return NextResponse.json(
      {
        success: false,
        message: "No se pudo obtener la configuración pública",
      },
      {
        status: 500,
      },
    );
  }
}
