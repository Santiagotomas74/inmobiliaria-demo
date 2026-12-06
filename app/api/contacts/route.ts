import { NextRequest, NextResponse } from "next/server";

import { connectDB } from "@/lib/mongodb";

import Contact from "@/models/Contact";
import Property from "@/models/Property";

import {
  contactFiltersSchema,
  createContactSchema,
} from "@/validations/contact";

/* ========================================= */
/* ESCAPAR EXPRESIONES REGULARES             */
/* ========================================= */

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/* ========================================= */
/* OBTENER CONSULTAS                         */
/* ========================================= */

export async function GET(request: NextRequest) {
  try {
    const params = Object.fromEntries(request.nextUrl.searchParams.entries());

    const validation = contactFiltersSchema.safeParse(params);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Los filtros ingresados no son válidos",
        },
        { status: 400 },
      );
    }

    await connectDB();

    const filters = validation.data;

    const query: Record<string, unknown> = {};

    /* BUSCADOR */

    if (filters.search) {
      const regex = new RegExp(escapeRegex(filters.search), "i");

      query.$or = [
        { name: regex },
        { email: regex },
        { phone: regex },
        { message: regex },
        { propertyTitle: regex },
      ];
    }

    /* FILTROS */

    if (filters.status) {
      query.status = filters.status;
    }

    if (filters.type) {
      query.type = filters.type;
    }

    if (filters.source) {
      query.source = filters.source;
    }

    if (filters.priority) {
      query.priority = filters.priority;
    }

    if (filters.isRead !== undefined) {
      query.isRead = filters.isRead;
    }

    /* PAGINACIÓN */

    const { page, limit } = filters;

    const skip = (page - 1) * limit;

    /* CONSULTAS A MONGODB */

    const [
      contacts,
      total,
      totalContacts,
      pending,
      contacted,
      following,
      completed,
      discarded,
      unread,
    ] = await Promise.all([
      Contact.find(query)
        .sort({
          createdAt: -1,
          _id: -1,
        })
        .skip(skip)
        .limit(limit)
        .lean(),

      Contact.countDocuments(query),

      Contact.countDocuments(),

      Contact.countDocuments({
        status: "pendiente",
      }),

      Contact.countDocuments({
        status: "contactada",
      }),

      Contact.countDocuments({
        status: "en_seguimiento",
      }),

      Contact.countDocuments({
        status: "finalizada",
      }),

      Contact.countDocuments({
        status: "descartada",
      }),

      Contact.countDocuments({
        isRead: false,
      }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      success: true,

      data: contacts,

      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },

      stats: {
        total: totalContacts,
        pending,
        contacted,
        following,
        completed,
        discarded,
        unread,
      },
    });
  } catch (error) {
    console.error("Error al obtener consultas:", error);

    return NextResponse.json(
      {
        success: false,
        message: "No se pudieron obtener las consultas",
      },
      { status: 500 },
    );
  }
}

/* ========================================= */
/* CREAR CONSULTA                            */
/* ========================================= */

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);

    const validation = createContactSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,

          message:
            validation.error.issues[0]?.message ||
            "Los datos ingresados no son válidos",

          errors: validation.error.flatten(),
        },
        { status: 400 },
      );
    }

    await connectDB();

    const data = validation.data;

    /* VALIDAR PROPIEDAD RELACIONADA */

    if (data.propertyId) {
      const property = await Property.findById(data.propertyId)
        .select("title")
        .lean();

      if (!property) {
        return NextResponse.json(
          {
            success: false,
            message: "La propiedad seleccionada no existe",
          },
          { status: 404 },
        );
      }

      data.propertyTitle = property.title;
    } else {
      data.propertyTitle = "";
    }

    /* REGISTRAR FECHA DE CONTACTO */

    if (data.status === "contactada" && !data.contactedAt) {
      data.contactedAt = new Date().toISOString();
    }

    const contact = await Contact.create(data);

    return NextResponse.json(
      {
        success: true,
        message: "Consulta registrada correctamente",
        data: contact,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error al crear consulta:", error);

    return NextResponse.json(
      {
        success: false,
        message: "No se pudo registrar la consulta",
      },
      { status: 500 },
    );
  }
}
