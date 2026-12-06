import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";

export async function GET() {
  try {
    const mongoose = await connectDB();

    const db = mongoose.connection.db;

    if (!db) {
      throw new Error("Base de datos no disponible");
    }

    await db.command({ ping: 1 });

    return NextResponse.json(
      {
        success: true,
        message: "MongoDB conectado correctamente",
        database: db.databaseName,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error de conexión con MongoDB:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Error de conexión con MongoDB",
      },
      { status: 503 },
    );
  }
}
