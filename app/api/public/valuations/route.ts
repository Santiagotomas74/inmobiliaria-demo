import { NextRequest, NextResponse } from "next/server";

import { connectDB } from "@/lib/mongodb";
import { createNotification } from "@/lib/notifications/createNotification";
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
      // Datos de contacto
      name: data.name,

      email: data.email,

      phone: data.phone,

      source: "web",

      // Información del inmueble
      propertyType: data.propertyType,

      operation: data.operation,

      address: data.address,

      city: data.city,

      province: data.province,

      neighborhood: data.neighborhood,

      // Características
      surfaceTotal: data.surfaceTotal,

      surfaceCovered: data.surfaceCovered,

      rooms: data.rooms,

      bedrooms: data.bedrooms,

      bathrooms: data.bathrooms,

      garages: data.garages,

      condition: data.condition,

      age: data.age,

      description: data.description,

      // Gestión administrativa
      status: "pendiente",

      internalNotes: "",

      isRead: false,

      visitDate: null,

      // Resultado de la tasación
      estimatedValue: null,

      estimatedCurrency: "USD",

      valuationNotes: "",

      completedAt: null,
    });
    /* ========================================= */
    /* GENERAR NOTIFICACIÓN                      */
    /* ========================================= */

    const valuationId = valuation._id.toString();

    const location = [data.address, data.city, data.province]
      .filter(Boolean)
      .join(", ");

    await createNotification({
      type: "new_valuation",

      module: "valuations",

      title: "Nueva solicitud de tasación",

      message: `${data.name} solicitó una tasación de un inmueble ubicado en ${location}.`,

      entityId: valuationId,

      href: "/admin/tasaciones",

      priority: "normal",

      deduplicationKey: `valuation:${valuationId}`,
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
