import { NextRequest, NextResponse, after } from "next/server";

import { connectDB } from "@/lib/mongodb";

import { createNotification } from "@/lib/notifications/createNotification";

import { sendPublicRequestPush } from "@/lib/push/sendPublicRequestPush";

import Valuation from "@/models/Valuation";

import { publicValuationSchema } from "@/validations/publicValuation";

import { readJsonBody, JsonBodyError } from "@/lib/api/readJsonBody";

/* ========================================= */
/* CREAR SOLICITUD PÚBLICA                    */
/* ========================================= */

export async function POST(request: NextRequest) {
  try {
    /* ===================================== */
    /* LEER SOLICITUD                        */
    /* ===================================== */

    const body = await readJsonBody(request);

    /* ===================================== */
    /* VALIDAR DATOS                         */
    /* ===================================== */

    const validation = publicValuationSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,

          message:
            validation.error.issues[0]?.message ||
            "Revisá los datos ingresados",

          errors: validation.error.flatten().fieldErrors,
        },
        {
          status: 400,
        },
      );
    }

    const data = validation.data;

    /* ===================================== */
    /* PROTECCIÓN ANTISPAM                   */
    /* ===================================== */

    if (data.website.trim()) {
      return NextResponse.json(
        {
          success: true,

          message: "Tu solicitud fue enviada correctamente",
        },
        {
          status: 201,
        },
      );
    }

    /* ===================================== */
    /* CONECTAR BASE DE DATOS                */
    /* ===================================== */

    await connectDB();

    /* ===================================== */
    /* CREAR TASACIÓN                        */
    /* ===================================== */

    const valuation = await Valuation.create({
      /* DATOS DE CONTACTO */

      name: data.name,

      email: data.email,

      phone: data.phone,

      source: "web",

      /* INFORMACIÓN DEL INMUEBLE */

      propertyType: data.propertyType,

      operation: data.operation,

      address: data.address,

      city: data.city,

      province: data.province,

      neighborhood: data.neighborhood,

      /* CARACTERÍSTICAS */

      surfaceTotal: data.surfaceTotal,

      surfaceCovered: data.surfaceCovered,

      rooms: data.rooms,

      bedrooms: data.bedrooms,

      bathrooms: data.bathrooms,

      garages: data.garages,

      condition: data.condition,

      age: data.age,

      description: data.description,

      /* GESTIÓN ADMINISTRATIVA */

      status: "pendiente",

      internalNotes: "",

      isRead: false,

      visitDate: null,

      /* RESULTADO DE LA TASACIÓN */

      estimatedValue: null,

      estimatedCurrency: "USD",

      valuationNotes: "",

      completedAt: null,
    });

    /* ===================================== */
    /* IDENTIFICADOR DE TASACIÓN             */
    /* ===================================== */

    const valuationId = valuation._id.toString();

    /* ===================================== */
    /* NOTIFICACIÓN INTERNA                  */
    /* ===================================== */

    const location = [data.address, data.city, data.province]
      .filter(Boolean)
      .join(", ");

    try {
      await createNotification({
        type: "new_valuation",

        module: "valuations",

        title: "Nueva solicitud de tasación",

        message: `${data.name} solicitó una tasación de un inmueble ubicado en ${location}.`,

        entityId: valuationId,

        href: `/admin/tasaciones?id=${valuationId}`,

        priority: "normal",

        deduplicationKey: `valuation:${valuationId}`,
      });
    } catch {
      console.error("[VALUATION] No se pudo generar la notificación interna.");
    }

    /* ===================================== */
    /* NOTIFICACIÓN WEB PUSH                 */
    /* ===================================== */

    after(async () => {
      await sendPublicRequestPush({
        type: "valuation",
        entityId: valuationId,
      });
    });

    /* ===================================== */
    /* RESPUESTA EXITOSA                     */
    /* ===================================== */

    return NextResponse.json(
      {
        success: true,

        message:
          "Recibimos tu solicitud de tasación. Nuestro equipo se pondrá en contacto con vos.",
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    /* ===================================== */
    /* ERRORES DE SOLICITUD                  */
    /* ===================================== */

    if (error instanceof JsonBodyError) {
      return NextResponse.json(
        {
          success: false,

          message: error.message,
        },
        {
          status: error.status,
        },
      );
    }

    /* ===================================== */
    /* ERROR INTERNO                         */
    /* ===================================== */

    console.error(
      "Error al crear tasación pública:",
      error instanceof Error ? error.name : "UnknownError",
    );

    return NextResponse.json(
      {
        success: false,

        message:
          "No pudimos enviar tu solicitud. Intentá nuevamente en unos minutos.",
      },
      {
        status: 500,
      },
    );
  }
}
