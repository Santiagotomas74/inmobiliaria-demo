"use client";

import { CalendarDays, RefreshCw, ChevronDown } from "lucide-react";

import type { AnalyticsPeriod } from "@/types/analytics";

import {
  ANALYTICS_PERIOD_OPTIONS,
  formatAnalyticsDate,
} from "./analyticsUtils";

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

type Props = {
  period: AnalyticsPeriod;

  onPeriodChange: (period: AnalyticsPeriod) => void;

  onRefresh: () => void;

  loading?: boolean;

  startDate?: string;

  endDate?: string;
};

/* ========================================= */
/* COMPONENTE                                */
/* ========================================= */

export default function AnalyticsFilters({
  period,
  onPeriodChange,
  onRefresh,
  loading = false,
  startDate,
  endDate,
}: Props) {
  return (
    <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      {/* INFORMACIÓN */}

      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
          <CalendarDays size={20} />
        </div>

        <div>
          <h2 className="text-sm font-semibold text-slate-800">
            Período de análisis
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            {startDate && endDate
              ? `${formatAnalyticsDate(startDate)} — ${formatAnalyticsDate(endDate)}`
              : "Seleccioná un rango de fechas."}
          </p>
        </div>
      </div>

      {/* FILTROS */}

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-0 flex-1 sm:flex-none">
          <select
            aria-label="Período de estadísticas"
            value={period}
            onChange={(event) =>
              onPeriodChange(event.target.value as AnalyticsPeriod)
            }
            className="h-10 w-full appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-9 text-xs font-medium text-slate-700 outline-none focus:border-blue-500 sm:w-44"
          >
            {ANALYTICS_PERIOD_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <ChevronDown
            size={15}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={onRefresh}
          className="flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />

          <span className="hidden sm:inline">Actualizar</span>
        </button>
      </div>
    </section>
  );
}
