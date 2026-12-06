import type { PublicProperty } from "@/types/publicProperty";

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

export interface FavoritesResponse {
  success: boolean;

  data: PublicProperty[];

  unavailableIds: string[];

  message?: string;
}

/* ========================================= */
/* OBTENER FAVORITOS                         */
/* ========================================= */

export async function getFavoriteProperties(
  ids: string[],
  signal?: AbortSignal,
): Promise<FavoritesResponse> {
  if (ids.length === 0) {
    return {
      success: true,

      data: [],

      unavailableIds: [],
    };
  }

  const response = await fetch("/api/public/properties/favorites", {
    method: "POST",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify({
      ids,
    }),

    cache: "no-store",

    signal,
  });

  const result = await response.json().catch(() => null);

  if (!response.ok || !result?.success) {
    throw new Error(result?.message || "No se pudieron cargar los favoritos.");
  }

  return result;
}
