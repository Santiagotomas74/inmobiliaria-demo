import { NextRequest, NextResponse } from "next/server";

import type { UploadApiResponse } from "cloudinary";

import cloudinary from "@/lib/cloudinary";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const FOLDER = "inmobiliaria_demo/properties";

/* ========================================= */
/* SUBIR IMAGEN                              */
/* ========================================= */

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        {
          success: false,
          message: "No se recibió ninguna imagen",
        },
        { status: 400 },
      );
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        {
          success: false,
          message: "Formato no permitido. Utilizá JPG, PNG o WEBP",
        },
        { status: 400 },
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          success: false,
          message: "La imagen no puede superar los 10 MB",
        },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    const result = await new Promise<UploadApiResponse>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: FOLDER,
          resource_type: "image",

          allowed_formats: ["jpg", "jpeg", "png", "webp"],

          transformation: [
            {
              width: 1920,
              height: 1920,
              crop: "limit",
              quality: "auto",
            },
          ],

          format: "webp",
        },

        (error, result) => {
          if (error || !result) {
            reject(error || new Error("Error al subir la imagen"));

            return;
          }

          resolve(result);
        },
      );

      stream.end(buffer);
    });

    return NextResponse.json(
      {
        success: true,
        message: "Imagen subida correctamente",

        data: {
          url: result.secure_url,
          publicId: result.public_id,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error al subir imagen:", error);

    return NextResponse.json(
      {
        success: false,
        message: "No se pudo subir la imagen",
      },
      { status: 500 },
    );
  }
}

/* ========================================= */
/* ELIMINAR IMAGEN                           */
/* ========================================= */

export async function DELETE(request: NextRequest) {
  try {
    const { publicId } = await request.json();

    if (typeof publicId !== "string" || !publicId.startsWith(`${FOLDER}/`)) {
      return NextResponse.json(
        {
          success: false,
          message: "Identificador de imagen inválido",
        },
        { status: 400 },
      );
    }

    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: "image",
      invalidate: true,
    });

    if (result.result !== "ok" && result.result !== "not found") {
      throw new Error("No se pudo eliminar la imagen");
    }

    return NextResponse.json({
      success: true,
      message: "Imagen eliminada correctamente",
    });
  } catch (error) {
    console.error("Error al eliminar imagen:", error);

    return NextResponse.json(
      {
        success: false,
        message: "No se pudo eliminar la imagen",
      },
      { status: 500 },
    );
  }
}
