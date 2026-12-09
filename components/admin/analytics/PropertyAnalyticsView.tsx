"use client";

import { useEffect, useState } from "react";

import { AlertCircle, LoaderCircle, RefreshCw, Info } from "lucide-react";

import { getPropertyAnalytics } from "@/services/analyticsDashboardService";

import type {
  AnalyticsDashboardData,
  AnalyticsPeriod,
} from "@/types/analytics";

import PropertyAnalyticsHeader from "./PropertyAnalyticsHeader";

import AnalyticsFilters from "./AnalyticsFilters";

import AnalyticsSummaryCards from "./AnalyticsSummaryCards";

import AnalyticsActivityChart from "./AnalyticsActivityChart";

import AnalyticsInteractionsChart from "./AnalyticsInteractionsChart";

import AnalyticsConversion from "./AnalyticsConversion";

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

type Props = {
  propertyId: string;
};

/* ========================================= */
/* COMPONENTE PRINCIPAL                      */
/* ========================================= */

export default function PropertyAnalyticsView({ propertyId }: Props) {
  /* ======================================= */
  /* ESTADOS                                 */
  /* ======================================= */

  const [period, setPeriod] = useState<AnalyticsPeriod>("30");

  const [data, setData] = useState<AnalyticsDashboardData | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);

  /* ======================================= */
  /* CARGAR ESTADÍSTICAS                     */
  /* ======================================= */

  useEffect(() => {
    const controller = new AbortController();

    const timeout = window.setTimeout(async () => {
      try {
        setLoading(true);

        setError("");

        const result = await getPropertyAnalytics(
          propertyId,
          period,
          controller.signal,
        );

        if (controller.signal.aborted) {
          return;
        }

        setData(result);
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        setError(
          error instanceof Error
            ? error.message
            : "No se pudieron cargar las estadísticas",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 0);

    return () => {
      window.clearTimeout(timeout);

      controller.abort();
    };
  }, [propertyId, period, refreshKey]);

  /* ======================================= */
  /* CAMBIAR PERÍODO                         */
  /* ======================================= */

  function handlePeriodChange(value: AnalyticsPeriod) {
    if (value === period) {
      return;
    }

    setLoading(true);

    setError("");

    setPeriod(value);
  }

  /* ======================================= */
  /* ACTUALIZAR                              */
  /* ======================================= */

  function handleRefresh() {
    if (loading) {
      return;
    }

    setLoading(true);

    setError("");

    setRefreshKey((previous) => previous + 1);
  }

  /* ======================================= */
  /* DATOS ACTUALES                          */
  /* ======================================= */

  const property = data?.topProperties.find(
    (item) => item.propertyId === propertyId,
  );

  const currentData = data?.period === period && property ? data : null;

  /* ======================================= */
  /* RENDERIZADO                             */
  /* ======================================= */

  return (
    <div className="mx-auto min-w-0 max-w-[1600px] space-y-5 pb-6">
      {/* ENCABEZADO */}

      <PropertyAnalyticsHeader propertyId={propertyId} property={property} />

      {/* ACTUALIZANDO */}

      {loading && (
        <div
          role="status"
          className="flex items-center gap-2 text-xs font-medium text-blue-600"
        >
          <LoaderCircle size={15} className="animate-spin" />
          Actualizando estadísticas...
        </div>
      )}

      {/* FILTROS */}

      <AnalyticsFilters
        period={period}
        onPeriodChange={handlePeriodChange}
        onRefresh={handleRefresh}
        loading={loading}
        startDate={currentData?.startDate}
        endDate={currentData?.endDate}
      />

      {/* ERROR */}

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 p-4"
        >
          <div className="flex items-start gap-3">
            <AlertCircle size={20} className="shrink-0 text-red-600" />

            <div>
              <p className="text-sm font-semibold text-red-800">
                No se pudieron cargar las estadísticas
              </p>

              <p className="mt-1 text-xs text-red-600">{error}</p>
            </div>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={handleRefresh}
            className="flex items-center gap-2 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-700 disabled:opacity-50"
          >
            <RefreshCw size={14} />
            Reintentar
          </button>
        </div>
      )}

      {/* ESTADO DE CARGA */}

      {loading && !currentData && (
        <div className="space-y-5" aria-busy="true">
          <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 9 }).map((_, index) => (
              <div
                key={index}
                className="h-40 animate-pulse rounded-xl border border-slate-200 bg-white p-5"
              >
                <div className="h-3 w-24 rounded bg-slate-200" />

                <div className="mt-4 h-8 w-16 rounded bg-slate-200" />

                <div className="mt-5 h-3 w-32 rounded bg-slate-100" />
              </div>
            ))}
          </div>

          <div className="grid gap-5 xl:grid-cols-2">
            <div className="h-96 animate-pulse rounded-xl border border-slate-200 bg-white" />

            <div className="h-96 animate-pulse rounded-xl border border-slate-200 bg-white" />
          </div>
        </div>
      )}

      {/* SIN INFORMACIÓN */}

      {!loading && !error && !currentData && (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-sm font-medium text-slate-600">
            No se encontró información de esta propiedad.
          </p>
        </div>
      )}

      {/* CONTENIDO */}

      {currentData && (
        <div
          aria-busy={loading}
          className={`space-y-5 transition-opacity ${
            loading ? "opacity-60" : "opacity-100"
          }`}
        >
          {/* RESUMEN */}

          <AnalyticsSummaryCards
            summary={currentData.summary}
            previousSummary={currentData.previousSummary}
            propertyMode
          />

          {/* GRÁFICOS */}

          <div className="grid min-w-0 items-stretch gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <AnalyticsActivityChart
              data={currentData.dailyActivity}
              propertyMode
            />

            <AnalyticsInteractionsChart
              summary={currentData.summary}
              propertyMode
            />
          </div>

          {/* INTERÉS COMERCIAL */}

          <AnalyticsConversion summary={currentData.summary} />

          {/* INFORMACIÓN */}

          <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/60 p-4">
            <Info size={19} className="shrink-0 text-blue-600" />

            <div>
              <p className="text-xs font-semibold text-blue-800">
                Acerca de las estadísticas
              </p>

              <p className="mt-1 text-xs leading-relaxed text-blue-700">
                Los indicadores corresponden exclusivamente a esta propiedad y
                al período seleccionado. Las sesiones no representan
                necesariamente personas diferentes. Los clics en WhatsApp y
                teléfono indican intención de contacto, pero no confirman una
                conversación.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
