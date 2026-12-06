import { NextRequest, NextResponse } from "next/server";

import mongoose from "mongoose";

import { connectDB } from "@/lib/mongodb";

import Contact from "@/models/Contact";
import Property from "@/models/Property";

import {
  createContactSchema,
  updateContactSchema,
} from "@/validations/contact";

type Context = {
  params: Promise<{
    id: string;
  }>;
};

/* ========================================= */
/* OBTENER CONSULTA POR ID                   */
/* ========================================= */

export async function GET(_request: NextRequest, { params }: Context) {
  try {
    const { id } = await params;

    if (!mongoose.isObjectIdOrHexString(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Identificador no válido",
        },
        { status: 400 },
      );
    }

    await connectDB();

    const contact = await Contact.findById(id).lean();

    if (!contact) {
      return NextResponse.json(
        {
          success: false,
          message: "Consulta no encontrada",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      data: contact,
    });
  } catch (error) {
    console.error("Error al obtener consulta:", error);

    return NextResponse.json(
      {
        success: false,
        message: "No se pudo obtener la consulta",
      },
      { status: 500 },
    );
  }
}

/* ========================================= */
/* ACTUALIZAR CONSULTA                       */
/* ========================================= */

export async function PATCH(request: NextRequest, { params }: Context) {
  try {
    const { id } = await params;

    if (!mongoose.isObjectIdOrHexString(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Identificador no válido",
        },
        { status: 400 },
      );
    }

    const body = await request.json().catch(() => null);

    const validation = updateContactSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,

          message:
            validation.error.issues[0]?.message ||
            "Los datos ingresados no son válidos",
        },
        { status: 400 },
      );
    }

    await connectDB();

    const existingContact = await Contact.findById(id).lean();

    if (!existingContact) {
      return NextResponse.json(
        {
          success: false,
          message: "Consulta no encontrada",
        },
        { status: 404 },
      );
    }

    const updateData = validation.data;

    /* VALIDAR CAMBIO DE PROPIEDAD */

    if (updateData.propertyId !== undefined) {
      if (updateData.propertyId) {
        const property = await Property.findById(updateData.propertyId)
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

        updateData.propertyTitle = property.title;
      } else {
        updateData.propertyTitle = "";
      }
    } else {
      delete updateData.propertyTitle;
    }

    /* REGISTRAR PRIMER CONTACTO */

    if (
      updateData.status === "contactada" &&
      !existingContact.contactedAt &&
      !updateData.contactedAt
    ) {
      updateData.contactedAt = new Date().toISOString();
    }

    /* VALIDAR DOCUMENTO RESULTANTE */

    const mergedData = {
      ...existingContact,
      ...updateData,
    };

    const mergedValidation = createContactSchema.safeParse(mergedData);

    if (!mergedValidation.success) {
      return NextResponse.json(
        {
          success: false,

          message:
            mergedValidation.error.issues[0]?.message ||
            "Los datos ingresados no son válidos",
        },
        { status: 400 },
      );
    }

    /* ACTUALIZAR DOCUMENTO */

    const contact = await Contact.findByIdAndUpdate(
      id,
      {
        $set: updateData,
      },
      {
        new: true,
        runValidators: true,
      },
    ).lean();

    if (!contact) {
      return NextResponse.json(
        {
          success: false,
          message: "Consulta no encontrada",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Consulta actualizada correctamente",
      data: contact,
    });
  } catch (error) {
    console.error("Error al actualizar consulta:", error);

    return NextResponse.json(
      {
        success: false,
        message: "No se pudo actualizar la consulta",
      },
      { status: 500 },
    );
  }
}

/* ========================================= */
/* ELIMINAR CONSULTA                         */
/* ========================================= */

export async function DELETE(_request: NextRequest, { params }: Context) {
  try {
    const { id } = await params;

    if (!mongoose.isObjectIdOrHexString(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Identificador no válido",
        },
        { status: 400 },
      );
    }

    await connectDB();

    const contact = await Contact.findByIdAndDelete(id);

    if (!contact) {
      return NextResponse.json(
        {
          success: false,
          message: "Consulta no encontrada",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Consulta eliminada correctamente",
    });
  } catch (error) {
    console.error("Error al eliminar consulta:", error);

    return NextResponse.json(
      {
        success: false,
        message: "No se pudo eliminar la consulta",
      },
      { status: 500 },
    );
  }
}
