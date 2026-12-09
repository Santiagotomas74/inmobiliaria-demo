import { NextRequest, NextResponse } from "next/server";

import type { UploadApiResponse } from "cloudinary";

import cloudinary from "@/lib/cloudinary";

import { isImageInUse } from "@/lib/media/isImageInUse";

/* ========================================= */
/* CONFIGURACIÓN                             */
/* ========================================= */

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

    /* VALIDAR ARCHIVO */

    if (!(file instanceof File)) {
      return NextResponse.json(
        {
          success: false,
          message: "No se recibió ninguna imagen",
        },
        { status: 400 },
      );
    }

    /* VALIDAR FORMATO */

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        {
          success: false,
          message: "Formato no permitido. Utilizá JPG, PNG o WEBP",
        },
        { status: 400 },
      );
    }

    /* VALIDAR TAMAÑO */

    if (file.size === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "La imagen está vacía",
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

    /* CONVERTIR ARCHIVO */

    const buffer = Buffer.from(await file.arrayBuffer());

    /* ===================================== */
    /* SUBIR A CLOUDINARY                    */
    /* ===================================== */

    const result = await new Promise<UploadApiResponse>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: FOLDER,

          resource_type: "image",

          allowed_formats: ["jpg", "jpeg", "png", "webp"],

          overwrite: false,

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

    /* ===================================== */
    /* VALIDAR RESPUESTA                     */
    /* ===================================== */

    if (!result.secure_url || !result.public_id) {
      throw new Error("Cloudinary no devolvió una referencia válida");
    }

    console.info("[MEDIA] Imagen subida:", {
      publicId: result.public_id,
      format: result.format,
    });

    /* ===================================== */
    /* RESPUESTA                             */
    /* ===================================== */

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
    const body = await request.json().catch(() => null);

    const publicId = body?.publicId;

    /* ===================================== */
    /* VALIDAR IDENTIFICADOR                 */
    /* ===================================== */

    if (
      typeof publicId !== "string" ||
      !publicId.startsWith(`${FOLDER}/`) ||
      publicId.length > 500
    ) {
      return NextResponse.json(
        {
          success: false,

          message: "Identificador de imagen inválido",
        },
        { status: 400 },
      );
    }

    /* ===================================== */
    /* COMPROBAR REFERENCIAS EN MONGODB      */
    /* ===================================== */

    const inUse = await isImageInUse(publicId);

    if (inUse) {
      console.warn("[MEDIA] Eliminación bloqueada. Imagen en uso:", publicId);

      return NextResponse.json(
        {
          success: false,

          code: "IMAGE_IN_USE",

          message:
            "La imagen no puede eliminarse porque todavía está siendo utilizada",
        },
        { status: 409 },
      );
    }

    /* ===================================== */
    /* ELIMINAR DE CLOUDINARY                */
    /* ===================================== */

    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: "image",

      invalidate: true,
    });

    /* ===================================== */
    /* VALIDAR RESULTADO                     */
    /* ===================================== */

    if (result.result !== "ok" && result.result !== "not found") {
      throw new Error("Cloudinary no pudo eliminar la imagen");
    }

    console.info("[MEDIA] Eliminación procesada:", {
      publicId,
      result: result.result,
    });

    /* ===================================== */
    /* RESPUESTA                             */
    /* ===================================== */

    return NextResponse.json({
      success: true,

      message:
        result.result === "not found"
          ? "La imagen ya no existe en Cloudinary"
          : "Imagen eliminada correctamente",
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
