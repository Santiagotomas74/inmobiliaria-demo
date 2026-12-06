import type { MapPropertyFilters, MapPropertiesResponse } from "@/types/map";

const API_URL = "/api/properties/map";

/* ========================================= */
/* OBTENER PROPIEDADES DEL MAPA              */
/* ========================================= */

export async function getMapProperties(
  filters: MapPropertyFilters = {},
  signal?: AbortSignal,
): Promise<MapPropertiesResponse> {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  });

  const query = params.toString();

  const url = query ? `${API_URL}?${query}` : API_URL;

  const response = await fetch(url, {
    method: "GET",

    cache: "no-store",

    signal,
  });

  const result = await response.json().catch(() => null);

  if (!response.ok || !result?.success) {
    throw new Error(
      result?.message || "No se pudieron cargar las propiedades del mapa",
    );
  }

  return result as MapPropertiesResponse;
}
