import { NextRequest, NextResponse } from "next/server";

import { getPublicProperty } from "@/lib/public/getPublicProperty";

import { getPublicSettings } from "@/lib/public/getPublicSettings";

import { generatePropertyPdf } from "@/lib/pdf/generatePropertyPdf";
import { safeRecordAnalyticsEvent } from "@/lib/analytics/safeRecordAnalyticsEvent";

import { getPdfFilename } from "@/lib/pdf/pdfUtils";

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

type Props = {
  params: Promise<{
    id: string;
  }>;
};

/* ========================================= */
/* GENERAR FICHA PDF                         */
/* ========================================= */

export async function GET(request: NextRequest, { params }: Props) {
  try {
    const { id } = await params;

    /* ========================================= */
    /* VALIDAR IDENTIFICADOR                     */
    /* ========================================= */

    if (!/^[a-f\d]{24}$/i.test(id)) {
      return NextResponse.json(
        {
          success: false,

          message: "El identificador de la propiedad no es válido.",
        },
        {
          status: 400,
        },
      );
    }

    /* ========================================= */
    /* OBTENER PROPIEDAD                         */
    /* ========================================= */

    const property = await getPublicProperty(id);

    if (!property) {
      return NextResponse.json(
        {
          success: false,

          message: "La propiedad no se encuentra disponible.",
        },
        {
          status: 404,
        },
      );
    }

    /* ========================================= */
    /* CONFIGURACIÓN                             */
    /* ========================================= */

    const settings = await getPublicSettings();

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();

    if (!siteUrl) {
      throw new Error("NEXT_PUBLIC_SITE_URL no está configurada.");
    }

    const baseUrl = new URL(siteUrl);

    if (!["http:", "https:"].includes(baseUrl.protocol)) {
      throw new Error("NEXT_PUBLIC_SITE_URL no es válida.");
    }

    const propertyUrl = new URL(
      `/propiedades/${property._id}`,
      baseUrl,
    ).toString();

    /* ========================================= */
    /* GENERAR PDF                               */
    /* ========================================= */

    const pdfBytes = await generatePropertyPdf({
      property,

      settings,

      propertyUrl,
    });

    /* ========================================= */
    /* NOMBRE DEL ARCHIVO                        */
    /* ========================================= */

    const filename = getPdfFilename(property.title, property._id);

    /* ========================================= */
    /* MODO DE VISUALIZACIÓN                     */
    /* ========================================= */

    const inline = request.nextUrl.searchParams.get("inline") === "true";
    await safeRecordAnalyticsEvent({
      event: inline ? "pdf_view" : "pdf_download",

      propertyId: property._id,

      source: "property_detail",
    });

    const disposition = inline ? "inline" : "attachment";

    /* ========================================= */
    /* RESPUESTA                                 */
    /* ========================================= */

    const buffer = new ArrayBuffer(pdfBytes.byteLength);

    new Uint8Array(buffer).set(pdfBytes);

    return new NextResponse(buffer, {
      status: 200,

      headers: {
        "Content-Type": "application/pdf",

        "Content-Disposition": `${disposition}; filename="${filename}"`,

        "Content-Length": String(pdfBytes.byteLength),

        "Cache-Control": "private, no-store, max-age=0",

        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Error al generar la ficha PDF:", error);

    return NextResponse.json(
      {
        success: false,

        message: "No se pudo generar la ficha de la propiedad.",
      },
      {
        status: 500,
      },
    );
  }
}
