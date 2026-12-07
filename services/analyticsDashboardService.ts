import type {
  AnalyticsPeriod,
  AnalyticsDashboardData,
  AnalyticsDashboardResponse,
} from "@/types/analytics";

/* ========================================= */
/* CONFIGURACIÓN                             */
/* ========================================= */

const API_URL = "/api/analytics";

/* ========================================= */
/* FILTROS                                   */
/* ========================================= */

export type AnalyticsDashboardFilters = {
  period?: AnalyticsPeriod;

  propertyId?: string;
};

/* ========================================= */
/* OBTENER ESTADÍSTICAS                       */
/* ========================================= */

export async function getAnalyticsDashboard(
  filters: AnalyticsDashboardFilters = {},
  signal?: AbortSignal,
): Promise<AnalyticsDashboardData> {
  const params = new URLSearchParams();

  /* PERÍODO */

  params.set("period", filters.period ?? "30");

  /* PROPIEDAD */

  if (filters.propertyId) {
    params.set("propertyId", filters.propertyId);
  }

  /* SOLICITUD */

  const response = await fetch(`${API_URL}?${params.toString()}`, {
    method: "GET",

    cache: "no-store",

    signal,
  });

  /* RESPUESTA */

  const result: AnalyticsDashboardResponse = await response
    .json()
    .catch(() => ({
      success: false,
      message: "Respuesta inválida del servidor",
    }));

  /* VALIDAR RESPUESTA */

  if (!response.ok || !result.success || !result.data) {
    throw new Error(
      result.message || "No se pudieron obtener las estadísticas",
    );
  }

  return result.data;
}
