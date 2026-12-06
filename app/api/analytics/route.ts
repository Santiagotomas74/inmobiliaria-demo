import { NextResponse } from "next/server";

/* ========================================= */
/* ESTADÍSTICAS ADMINISTRATIVAS               */
/* ========================================= */

export async function GET() {
  return NextResponse.json(
    {
      success: false,
      message: "El módulo de estadísticas está en desarrollo",
    },
    {
      status: 501,
    },
  );
}
