import type {
  Institutional,
  InstitutionalResponse,
} from "@/types/institutional";

import type { UpdateInstitutionalInput } from "@/validations/institutional";

/* ========================================= */
/* CONFIGURACIÓN                             */
/* ========================================= */

const API_URL = "/api/institutional";

/* ========================================= */
/* PROCESAR RESPUESTA                        */
/* ========================================= */

async function handleResponse(response: Response): Promise<Institutional> {
  const result: InstitutionalResponse | null = await response
    .json()
    .catch(() => null);

  if (!response.ok || !result?.success || !result.data) {
    throw new Error(result?.message || "No se pudo procesar la solicitud.");
  }

  return result.data;
}

/* ========================================= */
/* OBTENER CONFIGURACIÓN                     */
/* ========================================= */

export async function getInstitutional(
  signal?: AbortSignal,
): Promise<Institutional> {
  const response = await fetch(API_URL, {
    method: "GET",

    cache: "no-store",

    signal,
  });

  return handleResponse(response);
}

/* ========================================= */
/* ACTUALIZAR CONFIGURACIÓN                  */
/* ========================================= */

export async function updateInstitutional(
  data: UpdateInstitutionalInput,
): Promise<Institutional> {
  const response = await fetch(API_URL, {
    method: "PUT",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify(data),
  });

  return handleResponse(response);
}
