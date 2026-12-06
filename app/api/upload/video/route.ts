import { NextRequest, NextResponse } from "next/server";

import cloudinary from "@/lib/cloudinary";

const VIDEO_FOLDER = "inmobiliaria_demo/videos";

/* ========================================= */
/* GENERAR FIRMA PARA SUBIR VIDEO            */
/* ========================================= */

export async function POST() {
  try {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();

    const apiKey = process.env.CLOUDINARY_API_KEY?.trim();

    const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

    if (!cloudName || !apiKey || !apiSecret) {
      throw new Error("Credenciales de Cloudinary no configuradas");
    }

    const timestamp = Math.floor(Date.now() / 1000);

    const params = {
      timestamp,
      folder: VIDEO_FOLDER,
      allowed_formats: "mp4,mov,webm",
      overwrite: false,
    };

    const signature = cloudinary.utils.api_sign_request(params, apiSecret);

    return NextResponse.json({
      success: true,

      data: {
        cloudName,
        apiKey,
        signature,
        ...params,
      },
    });
  } catch (error) {
    console.error("Error al generar firma de video:", error);

    return NextResponse.json(
      {
        success: false,
        message: "No se pudo autorizar la subida del video",
      },
      { status: 500 },
    );
  }
}

/* ========================================= */
/* ELIMINAR VIDEO                            */
/* ========================================= */

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();

    const { publicId } = body;

    if (
      typeof publicId !== "string" ||
      !publicId.startsWith(`${VIDEO_FOLDER}/`)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Identificador de video inválido",
        },
        { status: 400 },
      );
    }

    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: "video",
      invalidate: true,
    });

    if (result.result !== "ok" && result.result !== "not found") {
      throw new Error("No se pudo eliminar el video");
    }

    return NextResponse.json({
      success: true,
      message: "Video eliminado correctamente",
    });
  } catch (error) {
    console.error("Error al eliminar video:", error);

    return NextResponse.json(
      {
        success: false,
        message: "No se pudo eliminar el video",
      },
      { status: 500 },
    );
  }
}
