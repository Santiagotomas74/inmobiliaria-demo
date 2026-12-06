import type {
  PublicProperty,
  PublicPropertyFilters,
  PublicPropertiesResponse,
  PublicPropertyResponse,
} from "@/types/publicProperty";

const API_URL = "/api/properties";

/* ========================================= */
/* MANEJAR RESPUESTAS                        */
/* ========================================= */

async function handleResponse<T>(response: Response): Promise<T> {
  const result = await response.json().catch(() => null);

  if (!response.ok || !result?.success) {
    throw new Error(result?.message || "No se pudo obtener la información");
  }

  return result as T;
}

/* ========================================= */
/* OBTENER PROPIEDADES PÚBLICAS               */
/* ========================================= */

export async function getPublicProperties(
  filters: PublicPropertyFilters = {},
  signal?: AbortSignal,
): Promise<PublicPropertiesResponse> {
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

  return handleResponse<PublicPropertiesResponse>(response);
}

/* ========================================= */
/* OBTENER PROPIEDAD POR ID                   */
/* ========================================= */

export async function getPublicPropertyById(
  id: string,
  signal?: AbortSignal,
): Promise<PublicProperty> {
  const response = await fetch(`${API_URL}/${encodeURIComponent(id)}`, {
    method: "GET",
    cache: "no-store",
    signal,
  });

  const result = await handleResponse<PublicPropertyResponse>(response);

  if (!result.data) {
    throw new Error("Propiedad no encontrada");
  }

  return result.data;
}
