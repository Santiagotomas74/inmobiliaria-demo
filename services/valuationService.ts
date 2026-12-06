import type {
  Valuation,
  ValuationFilters,
  ValuationsResponse,
  ValuationResponse,
} from "@/types/valuation";

import type {
  CreateValuationInput,
  UpdateValuationInput,
} from "@/validations/valuation";

const API_URL = "/api/valuations";

/* ========================================= */
/* MANEJAR RESPUESTAS                        */
/* ========================================= */

async function handleResponse<T>(response: Response): Promise<T> {
  const result = await response.json().catch(() => null);

  if (!response.ok || !result?.success) {
    throw new Error(result?.message || "No se pudo completar la operación");
  }

  return result as T;
}

/* ========================================= */
/* OBTENER TASACIONES                        */
/* ========================================= */

export async function getValuations(
  filters: ValuationFilters = {},
  signal?: AbortSignal,
): Promise<ValuationsResponse> {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  });

  const response = await fetch(`${API_URL}?${params.toString()}`, {
    method: "GET",
    cache: "no-store",
    signal,
  });

  return handleResponse<ValuationsResponse>(response);
}

/* ========================================= */
/* OBTENER TASACIÓN POR ID                   */
/* ========================================= */

export async function getValuationById(
  id: string,
  signal?: AbortSignal,
): Promise<Valuation> {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "GET",
    cache: "no-store",
    signal,
  });

  const result = await handleResponse<ValuationResponse>(response);

  if (!result.data) {
    throw new Error("Tasación no encontrada");
  }

  return result.data;
}

/* ========================================= */
/* CREAR TASACIÓN                            */
/* ========================================= */

export async function createValuation(
  data: CreateValuationInput,
): Promise<Valuation> {
  const response = await fetch(API_URL, {
    method: "POST",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify(data),
  });

  const result = await handleResponse<ValuationResponse>(response);

  if (!result.data) {
    throw new Error("No se pudo registrar la tasación");
  }

  return result.data;
}

/* ========================================= */
/* ACTUALIZAR TASACIÓN                       */
/* ========================================= */

export async function updateValuation(
  id: string,
  data: UpdateValuationInput,
): Promise<Valuation> {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PATCH",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify(data),
  });

  const result = await handleResponse<ValuationResponse>(response);

  if (!result.data) {
    throw new Error("No se pudo actualizar la tasación");
  }

  return result.data;
}

/* ========================================= */
/* MARCAR COMO LEÍDA                         */
/* ========================================= */

export async function markValuationAsRead(id: string): Promise<Valuation> {
  return updateValuation(id, {
    isRead: true,
  });
}

/* ========================================= */
/* ELIMINAR TASACIÓN                         */
/* ========================================= */

export async function deleteValuation(id: string): Promise<void> {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
  });

  await handleResponse(response);
}
