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

export interface AnalyticsDashboardFilters {
  period?: AnalyticsPeriod;

  propertyId?: string;
}

/* ========================================= */
/* OBTENER ESTADÍSTICAS                       */
/* ========================================= */

export async function getAnalyticsDashboard(
  filters: AnalyticsDashboardFilters = {},
  signal?: AbortSignal,
): Promise<AnalyticsDashboardData> {
  const searchParams = new URLSearchParams();

  searchParams.set("period", filters.period ?? "30");

  if (filters.propertyId) {
    searchParams.set("propertyId", filters.propertyId);
  }

  const response = await fetch(`${API_URL}?${searchParams.toString()}`, {
    method: "GET",

    cache: "no-store",

    signal,
  });

  const result: AnalyticsDashboardResponse = await response.json();

  if (!response.ok || !result.success || !result.data) {
    throw new Error(
      result.message || "No se pudieron obtener las estadísticas",
    );
  }

  return result.data;
}

/* ========================================= */
/* ESTADÍSTICAS INDIVIDUALES                  */
/* ========================================= */

export async function getPropertyAnalytics(
  propertyId: string,
  period: AnalyticsPeriod = "30",
  signal?: AbortSignal,
): Promise<AnalyticsDashboardData> {
  return getAnalyticsDashboard(
    {
      period,
      propertyId,
    },
    signal,
  );
}
