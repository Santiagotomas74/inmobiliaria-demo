import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import type { PropertyStatus } from "@/types/property";
import { connectDB } from "@/lib/mongodb";
import Property from "@/models/Property";

import {
  createPropertySchema,
  updatePropertySchema,
} from "@/validations/property";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

/* ========================================= */
/* VALIDAR ID                                */
/* ========================================= */

function isValidId(id: string) {
  return mongoose.isObjectIdOrHexString(id);
}

/* ========================================= */
/* GET - OBTENER PROPIEDAD POR ID            */
/* ========================================= */

export async function GET(request: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params;

    if (!isValidId(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "El ID de la propiedad no es válido",
        },
        {
          status: 400,
        },
      );
    }

    await connectDB();

    const isAdmin = request.nextUrl.searchParams.get("admin") === "true";

    const publicStatuses: PropertyStatus[] = ["disponible", "reservada"];

    const query = isAdmin
      ? {
          _id: id,
        }
      : {
          _id: id,
          active: true,
          status: {
            $in: publicStatuses,
          },
        };

    const property = await Property.findOne(query).lean();

    if (!property) {
      return NextResponse.json(
        {
          success: false,
          message: "Propiedad no encontrada",
        },
        {
          status: 404,
        },
      );
    }

    /* RESPUESTA ADMINISTRATIVA */

    if (isAdmin) {
      return NextResponse.json({
        success: true,
        data: property,
      });
    }

    /* RESPUESTA PÚBLICA */

    const { address, postalCode, location, publicLocation, ...rest } = property;

    return NextResponse.json(
      {
        success: true,

        data: {
          ...rest,

          address: property.showExactLocation ? address : "",

          postalCode: property.showExactLocation ? postalCode : "",

          location: property.showExactLocation
            ? location
            : (publicLocation ?? null),
        },
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error("Error al obtener propiedad:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Error al obtener la propiedad",
      },
      {
        status: 500,
      },
    );
  }
}

/* ========================================= */
/* PATCH - ACTUALIZAR PROPIEDAD               */
/* ========================================= */

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params;

    if (!isValidId(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "El ID de la propiedad no es válido",
        },
        {
          status: 400,
        },
      );
    }

    const body = await request.json().catch(() => null);

    const validation = updatePropertySchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Los datos enviados no son válidos",
          errors: validation.error.flatten().fieldErrors,
        },
        {
          status: 400,
        },
      );
    }

    await connectDB();

    const existingProperty = await Property.findById(id).lean();

    if (!existingProperty) {
      return NextResponse.json(
        {
          success: false,
          message: "Propiedad no encontrada",
        },
        {
          status: 404,
        },
      );
    }

    const updateData = validation.data;

    /* VALIDAR ESTADO FINAL DE LA PROPIEDAD */

    const mergedData = {
      ...existingProperty,
      ...updateData,
    };

    /* ACTUALIZAR PORTADA SI CAMBIAN LAS IMÁGENES */

    if (updateData.images !== undefined) {
      const currentMainImage = mergedData.mainImage;

      const mainImageExists = mergedData.images.some(
        (image) => image.url === currentMainImage,
      );

      if (updateData.mainImage === undefined && !mainImageExists) {
        mergedData.mainImage = mergedData.images[0]?.url ?? "";

        updateData.mainImage = mergedData.mainImage;
      }
    }

    const finalValidation = createPropertySchema.safeParse(mergedData);

    if (!finalValidation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "La actualización contiene datos inválidos",
          errors: finalValidation.error.flatten().fieldErrors,
        },
        {
          status: 400,
        },
      );
    }

    /* ACTUALIZAR */

    const updatedProperty = await Property.findByIdAndUpdate(
      id,
      {
        $set: updateData,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedProperty) {
      return NextResponse.json(
        {
          success: false,
          message: "Propiedad no encontrada",
        },
        {
          status: 404,
        },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Propiedad actualizada correctamente",
        data: updatedProperty,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error("Error al actualizar propiedad:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Error al actualizar la propiedad",
      },
      {
        status: 500,
      },
    );
  }
}

/* ========================================= */
/* DELETE - ELIMINAR PROPIEDAD                */
/* ========================================= */

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params;

    if (!isValidId(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "El ID de la propiedad no es válido",
        },
        {
          status: 400,
        },
      );
    }

    await connectDB();

    const property = await Property.findByIdAndDelete(id);

    if (!property) {
      return NextResponse.json(
        {
          success: false,
          message: "Propiedad no encontrada",
        },
        {
          status: 404,
        },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Propiedad eliminada correctamente",
        data: {
          _id: property._id,
        },
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error("Error al eliminar propiedad:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Error al eliminar la propiedad",
      },
      {
        status: 500,
      },
    );
  }
}
