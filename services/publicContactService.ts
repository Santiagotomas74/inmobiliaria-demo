import type {
  PublicContactData,
  PublicContactResponse,
} from "@/types/publicContact";

/* ========================================= */
/* CONFIGURACIÓN                             */
/* ========================================= */

const API_URL = "/api/public/contacts";

/* ========================================= */
/* ERROR PERSONALIZADO                       */
/* ========================================= */

export class PublicContactError extends Error {
  public errors?: Record<string, string[]>;

  constructor(message: string, errors?: Record<string, string[]>) {
    super(message);

    this.name = "PublicContactError";

    this.errors = errors;
  }
}

/* ========================================= */
/* ENVIAR CONSULTA                           */
/* ========================================= */

export async function sendPublicContact(
  data: PublicContactData,
  signal?: AbortSignal,
): Promise<PublicContactResponse> {
  const response = await fetch(API_URL, {
    method: "POST",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify(data),

    cache: "no-store",

    signal,
  });

  const result = (await response
    .json()
    .catch(() => null)) as PublicContactResponse | null;

  if (!response.ok || !result?.success) {
    throw new PublicContactError(
      result?.message || "No se pudo enviar la consulta",

      result?.errors,
    );
  }

  return result;
}
