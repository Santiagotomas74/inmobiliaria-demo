import mongoose from "mongoose";
import dns from "node:dns";

// Configuración DNS para desarrollo local
if (process.env.NODE_ENV === "development") {
  dns.setServers(["1.1.1.1", "8.8.8.8"]);
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongooseCache ?? {
  conn: null,
  promise: null,
};

global.mongooseCache = cached;

export async function connectDB(): Promise<typeof mongoose> {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("MONGODB_URI no está definida en .env.local");
  }

  // Reutilizar conexión existente
  if (cached.conn) {
    return cached.conn;
  }

  // Crear una nueva conexión
  if (!cached.promise) {
    cached.promise = mongoose.connect(uri, {
      bufferCommands: false,
      maxPoolSize: 5,
      minPoolSize: 0,
      serverSelectionTimeoutMS: 10000,
      maxIdleTimeMS: 60000,
    });
  }

  try {
    cached.conn = await cached.promise;

    console.log("MongoDB conectado correctamente");

    return cached.conn;
  } catch (error) {
    cached.promise = null;

    console.error("Error al conectar MongoDB:", error);

    throw error;
  }
}
