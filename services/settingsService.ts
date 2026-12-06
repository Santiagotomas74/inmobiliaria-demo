import type { Settings, SettingsResponse } from "@/types/settings";

import type { UpdateSettingsInput } from "@/validations/settings";

const API_URL = "/api/settings";

/* ========================================= */
/* MANEJAR RESPUESTAS                        */
/* ========================================= */

async function handleResponse(response: Response): Promise<Settings> {
  const result: SettingsResponse | null = await response
    .json()
    .catch(() => null);

  if (!response.ok || !result?.success || !result.data) {
    throw new Error(result?.message || "No se pudo completar la operación");
  }

  return result.data;
}

/* ========================================= */
/* OBTENER CONFIGURACIÓN                     */
/* ========================================= */

export async function getSettings(signal?: AbortSignal): Promise<Settings> {
  const response = await fetch(API_URL, {
    method: "GET",

    cache: "no-store",

    signal,
  });

  return handleResponse(response);
}

/* ========================================= */
/* GUARDAR CONFIGURACIÓN                     */
/* ========================================= */

export async function updateSettings(
  data: UpdateSettingsInput,
): Promise<Settings> {
  const response = await fetch(API_URL, {
    method: "PUT",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify(data),
  });

  return handleResponse(response);
}
