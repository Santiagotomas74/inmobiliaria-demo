import type {
  PublicValuationData,
  PublicValuationResponse,
} from "@/types/publicValuation";

/* ========================================= */
/* CONFIGURACIÓN                             */
/* ========================================= */

const API_URL = "/api/public/valuations";

/* ========================================= */
/* ERROR PERSONALIZADO                       */
/* ========================================= */

export class PublicValuationError extends Error {
  public errors?: Record<string, string[]>;

  constructor(message: string, errors?: Record<string, string[]>) {
    super(message);

    this.name = "PublicValuationError";

    this.errors = errors;
  }
}

/* ========================================= */
/* ENVIAR SOLICITUD                           */
/* ========================================= */

export async function sendPublicValuation(
  data: PublicValuationData,
  signal?: AbortSignal,
): Promise<PublicValuationResponse> {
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
    .catch(() => null)) as PublicValuationResponse | null;

  if (!response.ok || !result?.success) {
    throw new PublicValuationError(
      result?.message || "No se pudo enviar la solicitud de tasación",

      result?.errors,
    );
  }

  return result;
}
