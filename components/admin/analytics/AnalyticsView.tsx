"use client";

import { useEffect, useState } from "react";

import {
  ChartNoAxesCombined,
  AlertCircle,
  LoaderCircle,
  RefreshCw,
  Info,
} from "lucide-react";

import { getAnalyticsDashboard } from "@/services/analyticsDashboardService";

import type {
  AnalyticsDashboardData,
  AnalyticsPeriod,
} from "@/types/analytics";

import AnalyticsFilters from "./AnalyticsFilters";
import AnalyticsSummaryCards from "./AnalyticsSummaryCards";
import AnalyticsActivityChart from "./AnalyticsActivityChart";
import AnalyticsInteractionsChart from "./AnalyticsInteractionsChart";
import AnalyticsTopProperties from "./AnalyticsTopProperties";

/* ========================================= */
/* COMPONENTE PRINCIPAL                      */
/* ========================================= */

export default function AnalyticsView() {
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

        const result = await getAnalyticsDashboard(
          {
            period,
          },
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
  }, [period, refreshKey]);

  /* ======================================= */
  /* CAMBIAR PERÍODO                         */
  /* ======================================= */

  function handlePeriodChange(value: AnalyticsPeriod) {
    if (value === period) return;

    setLoading(true);

    setError("");

    setPeriod(value);
  }

  /* ======================================= */
  /* ACTUALIZAR                              */
  /* ======================================= */

  function handleRefresh() {
    if (loading) return;

    setLoading(true);

    setRefreshKey((previous) => previous + 1);
  }

  /* ======================================= */
  /* DATOS DEL PERÍODO ACTUAL                */
  /* ======================================= */

  const currentData = data?.period === period ? data : null;

  /* ======================================= */
  /* RENDERIZADO                             */
  /* ======================================= */

  return (
    <div className="mx-auto min-w-0 max-w-[1600px] space-y-5 pb-6">
      {/* =================================== */}
      {/* ENCABEZADO                          */}
      {/* =================================== */}

      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-blue-600">
            <ChartNoAxesCombined size={25} />
          </div>

          <div>
            <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
              Estadísticas
            </h1>

            <p className="mt-1 text-xs leading-relaxed text-slate-500 sm:text-sm">
              Analizá el rendimiento y la actividad de tu sitio inmobiliario.
            </p>
          </div>
        </div>

        {loading && (
          <div className="flex items-center gap-2 text-xs font-medium text-blue-600">
            <LoaderCircle size={15} className="animate-spin" />
            Actualizando estadísticas...
          </div>
        )}
      </header>

      {/* =================================== */}
      {/* FILTROS                             */}
      {/* =================================== */}

      <AnalyticsFilters
        period={period}
        onPeriodChange={handlePeriodChange}
        onRefresh={handleRefresh}
        loading={loading}
        startDate={currentData?.startDate}
        endDate={currentData?.endDate}
      />

      {/* =================================== */}
      {/* ERROR                               */}
      {/* =================================== */}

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
            onClick={handleRefresh}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-700 disabled:opacity-50"
          >
            <RefreshCw size={14} />
            Reintentar
          </button>
        </div>
      )}

      {/* =================================== */}
      {/* ESTADO DE CARGA                     */}
      {/* =================================== */}

      {loading && !currentData && (
        <div className="space-y-5" aria-busy="true">
          <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
            {Array.from({ length: 10 }).map((_, index) => (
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

      {/* =================================== */}
      {/* CONTENIDO                           */}
      {/* =================================== */}

      {currentData && (
        <div
          aria-busy={loading}
          className={`space-y-5 transition-opacity ${
            loading ? "opacity-60" : "opacity-100"
          }`}
        >
          {/* ESTADÍSTICAS GENERALES */}

          <AnalyticsSummaryCards
            summary={currentData.summary}
            previousSummary={currentData.previousSummary}
          />

          {/* GRÁFICOS */}

          <div className="grid min-w-0 items-stretch gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <AnalyticsActivityChart data={currentData.dailyActivity} />

            <AnalyticsInteractionsChart summary={currentData.summary} />
          </div>

          {/* RANKING */}

          <AnalyticsTopProperties properties={currentData.topProperties} />

          {/* INFORMACIÓN */}

          <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/60 p-4">
            <Info size={19} className="shrink-0 text-blue-600" />

            <div>
              <p className="text-xs font-semibold text-blue-800">
                Acerca de las estadísticas
              </p>

              <p className="mt-1 text-xs leading-relaxed text-blue-700">
                Los indicadores se calculan a partir de las interacciones
                registradas en el sitio web. Las sesiones no representan
                necesariamente personas diferentes. Los clics en WhatsApp y
                teléfono indican intención de contacto, pero no confirman que se
                haya realizado una conversación.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
