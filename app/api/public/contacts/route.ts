import { NextRequest, NextResponse, after } from "next/server";

import { connectDB } from "@/lib/mongodb";

import Contact from "@/models/Contact";
import Property from "@/models/Property";

import { createNotification } from "@/lib/notifications/createNotification";

import { sendPublicRequestPush } from "@/lib/push/sendPublicRequestPush";

import { publicContactSchema } from "@/validations/publicContact";

import type { PropertyStatus } from "@/types/property";

/* ========================================= */
/* CONFIGURACIÓN                             */
/* ========================================= */

const MAX_BODY_SIZE = 32 * 1024;

const PUBLIC_STATUSES: PropertyStatus[] = ["disponible", "reservada"];

/* ========================================= */
/* CREAR CONSULTA PÚBLICA                    */
/* ========================================= */

export async function POST(request: NextRequest) {
  try {
    /* ===================================== */
    /* VALIDAR CONTENT TYPE                  */
    /* ===================================== */

    const contentType = request.headers.get("content-type") || "";

    if (!contentType.includes("application/json")) {
      return NextResponse.json(
        {
          success: false,
          message: "Formato de solicitud no válido",
        },
        {
          status: 415,
        },
      );
    }

    /* ===================================== */
    /* VALIDAR TAMAÑO                        */
    /* ===================================== */

    const contentLength = Number(request.headers.get("content-length") || 0);

    if (contentLength > MAX_BODY_SIZE) {
      return NextResponse.json(
        {
          success: false,
          message: "La solicitud es demasiado grande",
        },
        {
          status: 413,
        },
      );
    }

    /* ===================================== */
    /* LEER CUERPO CON LÍMITE                 */
    /* ===================================== */

    const reader = request.body?.getReader();

    if (!reader) {
      return NextResponse.json(
        {
          success: false,
          message: "La solicitud está vacía",
        },
        {
          status: 400,
        },
      );
    }

    const decoder = new TextDecoder();

    let bodyText = "";

    let totalBytes = 0;

    try {
      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        totalBytes += value.byteLength;

        if (totalBytes > MAX_BODY_SIZE) {
          await reader.cancel();

          return NextResponse.json(
            {
              success: false,
              message: "La solicitud es demasiado grande",
            },
            {
              status: 413,
            },
          );
        }

        bodyText += decoder.decode(value, {
          stream: true,
        });
      }

      bodyText += decoder.decode();
    } finally {
      reader.releaseLock();
    }

    /* ===================================== */
    /* CONVERTIR JSON                        */
    /* ===================================== */

    let body: unknown;

    try {
      body = JSON.parse(bodyText);
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Los datos enviados no son válidos",
        },
        {
          status: 400,
        },
      );
    }

    /* ===================================== */
    /* VALIDAR DATOS                         */
    /* ===================================== */

    const validation = publicContactSchema.safeParse(body);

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
    /* PROTECCIÓN HONEYPOT                   */
    /* ===================================== */

    if (data.website.trim()) {
      return NextResponse.json(
        {
          success: true,
          message: "Tu consulta fue enviada correctamente",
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
    /* VALIDAR PROPIEDAD RELACIONADA          */
    /* ===================================== */

    let propertyId: string | null = null;

    let propertyTitle = "";

    if (data.type !== "general" && data.propertyId) {
      const property = await Property.findOne({
        _id: data.propertyId,

        active: true,

        status: {
          $in: PUBLIC_STATUSES,
        },
      })
        .select("_id title")
        .lean();

      if (!property) {
        return NextResponse.json(
          {
            success: false,
            message: "La propiedad seleccionada ya no está disponible",
          },
          {
            status: 404,
          },
        );
      }

      propertyId = property._id.toString();

      propertyTitle = property.title;
    }

    /* ===================================== */
    /* GUARDAR CONSULTA                      */
    /* ===================================== */

    const contact = await Contact.create({
      name: data.name,

      email: data.email,

      phone: data.phone,

      type: data.type,

      source: "web",

      propertyId,

      propertyTitle,

      message: data.message,

      status: "pendiente",

      priority: "normal",

      internalNotes: "",

      isRead: false,

      contactedAt: null,

      followUpAt: null,
    });

    /* ===================================== */
    /* IDENTIFICADOR DE CONSULTA             */
    /* ===================================== */

    const contactId = contact._id.toString();

    /* ===================================== */
    /* NOTIFICACIÓN INTERNA                  */
    /* ===================================== */

    const notificationMessage = propertyTitle
      ? `${data.name} realizó una consulta por "${propertyTitle}".`
      : `${data.name} envió una nueva consulta general.`;

    try {
      await createNotification({
        type: "new_contact",

        module: "contacts",

        title: propertyTitle
          ? "Nueva consulta por propiedad"
          : "Nueva consulta recibida",

        message: notificationMessage,

        entityId: contactId,

        href: `/admin/consultas?id=${contactId}`,

        priority: "normal",

        deduplicationKey: `contact:${contactId}`,
      });
    } catch {
      console.error("[CONTACT] No se pudo generar la notificación interna.");
    }

    /* ===================================== */
    /* NOTIFICACIÓN WEB PUSH                 */
    /* ===================================== */

    after(async () => {
      await sendPublicRequestPush({
        type: "contact",
        entityId: contactId,
      });
    });

    /* ===================================== */
    /* RESPUESTA                             */
    /* ===================================== */

    return NextResponse.json(
      {
        success: true,

        message:
          "Tu consulta fue enviada correctamente. Nos pondremos en contacto con vos a la brevedad.",
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    console.error(
      "Error al crear consulta pública:",
      error instanceof Error ? error.name : "UnknownError",
    );

    return NextResponse.json(
      {
        success: false,

        message:
          "No pudimos enviar tu consulta. Intentá nuevamente en unos minutos.",
      },
      {
        status: 500,
      },
    );
  }
}
