import type { PublicMapFilters, PublicMapResponse } from "@/types/publicMap";

const API_URL = "/api/public/properties/map";

/* ========================================= */
/* OBTENER PROPIEDADES                       */
/* ========================================= */

export async function getPublicMapProperties(
  filters: PublicMapFilters = {},
  signal?: AbortSignal,
): Promise<PublicMapResponse> {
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

  const result = await response.json().catch(() => null);

  if (!response.ok || !result?.success) {
    throw new Error(result?.message || "No se pudieron cargar las propiedades");
  }

  return result as PublicMapResponse;
}
