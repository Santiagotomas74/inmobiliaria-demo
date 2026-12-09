"use client";

import Link from "next/link";

import { useCallback, useEffect, useState } from "react";

import {
  CalendarDays,
  CalendarCheck,
  Clock3,
  CheckCircle2,
  ArrowUpRight,
  RefreshCw,
  AlertCircle,
  Plus,
  XCircle,
} from "lucide-react";

import { getAgendaEvents } from "@/services/agendaService";

import type { AgendaEvent, AgendaStats } from "@/types/agenda";

import AgendaEventCard from "../agenda/AgendaEventCard";

import { getTodayDateKey, formatAgendaDate } from "../agenda/agendaUtils";

/* ========================================= */
/* CONFIGURACIÓN                             */
/* ========================================= */

const REFRESH_INTERVAL = 60_000;

const MAX_VISIBLE_EVENTS = 5;

const INITIAL_STATS: AgendaStats = {
  total: 0,
  scheduled: 0,
  confirmed: 0,
  completed: 0,
  cancelled: 0,
  pending: 0,
};

/* ========================================= */
/* COMPONENTE                                */
/* ========================================= */

export default function DashboardAgenda() {
  /* ======================================= */
  /* ESTADOS                                 */
  /* ======================================= */

  const [today, setToday] = useState("");

  const [events, setEvents] = useState<AgendaEvent[]>([]);

  const [stats, setStats] = useState<AgendaStats>(INITIAL_STATS);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);

  /* ======================================= */
  /* ACTUALIZAR MANUALMENTE                   */
  /* ======================================= */

  const handleRefresh = useCallback(() => {
    setRefreshKey((previous) => previous + 1);
  }, []);

  /* ======================================= */
  /* ACTUALIZACIÓN AUTOMÁTICA                 */
  /* ======================================= */

  useEffect(() => {
    const interval = window.setInterval(() => {
      handleRefresh();
    }, REFRESH_INTERVAL);

    function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        handleRefresh();
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.clearInterval(interval);

      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [handleRefresh]);

  /* ======================================= */
  /* CARGAR COMPROMISOS                      */
  /* ======================================= */

  useEffect(() => {
    const controller = new AbortController();

    const timeout = window.setTimeout(async () => {
      const currentDate = getTodayDateKey();

      setToday(currentDate);

      setLoading(true);

      setError("");

      try {
        const response = await getAgendaEvents(
          {
            from: currentDate,
            to: currentDate,
          },
          controller.signal,
        );

        if (controller.signal.aborted) {
          return;
        }

        setEvents(response.data);

        setStats(response.stats);
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        setError(
          error instanceof Error
            ? error.message
            : "No se pudo cargar la agenda del día",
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
  }, [refreshKey]);

  /* ======================================= */
  /* EVENTOS VISIBLES                        */
  /* ======================================= */

  const sortedEvents = [...events].sort((first, second) => {
    // Los compromisos de todo el día
    // aparecen antes de los horarios específicos.

    if (first.allDay !== second.allDay) {
      return first.allDay ? -1 : 1;
    }

    return (
      new Date(first.startDate).getTime() - new Date(second.startDate).getTime()
    );
  });

  const visibleEvents = sortedEvents.slice(0, MAX_VISIBLE_EVENTS);

  const remainingEvents = Math.max(0, events.length - MAX_VISIBLE_EVENTS);

  /* ======================================= */
  /* RENDERIZADO                             */
  /* ======================================= */

  return (
    <section
      aria-busy={loading}
      className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
    >
      {/* =================================== */}
      {/* ENCABEZADO                          */}
      {/* =================================== */}

      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <CalendarDays size={23} />
          </div>

          <div>
            <h2 className="text-base font-semibold text-slate-800">
              Agenda de hoy
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              {today ? formatAgendaDate(today) : "Consultando fecha actual..."}
            </p>
          </div>
        </div>

        {/* ACCIONES */}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            aria-label="Actualizar agenda"
            title="Actualizar agenda"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          </button>

          <Link
            href="/admin/agenda"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-blue-100 bg-blue-50 px-3 text-xs font-semibold text-blue-600 transition-colors hover:bg-blue-100"
          >
            Ver agenda
            <ArrowUpRight size={14} />
          </Link>
        </div>
      </header>

      {/* =================================== */}
      {/* CONTENIDO                           */}
      {/* =================================== */}

      <div className="space-y-4 p-4 sm:p-5">
        {/* ================================= */}
        {/* ESTADÍSTICAS                      */}
        {/* ================================= */}

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
          {/* TOTAL */}

          <div className="min-w-0 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="flex items-center gap-1.5 text-slate-500">
              <CalendarDays size={14} className="shrink-0" />

              <span className="text-[10px] font-medium sm:text-xs">
                Total del día
              </span>
            </div>

            <p className="mt-2 text-2xl font-bold tabular-nums text-slate-800">
              {stats.total}
            </p>
          </div>

          {/* PENDIENTES */}

          <div className="min-w-0 rounded-xl border border-blue-100 bg-blue-50/70 p-3">
            <div className="flex items-center gap-1.5 text-blue-600">
              <Clock3 size={14} className="shrink-0" />

              <span className="text-[10px] font-medium sm:text-xs">
                Pendientes
              </span>
            </div>

            <p className="mt-2 text-2xl font-bold tabular-nums text-blue-700">
              {stats.pending}
            </p>
          </div>

          {/* REALIZADOS */}

          <div className="min-w-0 rounded-xl border border-emerald-100 bg-emerald-50/70 p-3">
            <div className="flex items-center gap-1.5 text-emerald-600">
              <CheckCircle2 size={14} className="shrink-0" />

              <span className="text-[10px] font-medium sm:text-xs">
                Realizados
              </span>
            </div>

            <p className="mt-2 text-2xl font-bold tabular-nums text-emerald-700">
              {stats.completed}
            </p>
          </div>

          {/* CANCELADOS */}

          <div className="min-w-0 rounded-xl border border-red-100 bg-red-50/70 p-3">
            <div className="flex items-center gap-1.5 text-red-500">
              <XCircle size={14} className="shrink-0" />

              <span className="text-[10px] font-medium sm:text-xs">
                Cancelados
              </span>
            </div>

            <p className="mt-2 text-2xl font-bold tabular-nums text-red-600">
              {stats.cancelled}
            </p>
          </div>
        </div>

        {/* ================================= */}
        {/* ERROR                             */}
        {/* ================================= */}

        {error && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4"
          >
            <div className="flex items-start gap-2">
              <AlertCircle size={18} className="shrink-0 text-red-600" />

              <div>
                <p className="text-xs font-semibold text-red-800">
                  No se pudo actualizar la agenda
                </p>

                <p className="mt-1 text-xs text-red-600">{error}</p>

                {events.length > 0 && (
                  <p className="mt-1 text-xs text-red-600">
                    Se muestran los últimos datos obtenidos.
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading}
              className="rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-700 disabled:opacity-50"
            >
              Reintentar
            </button>
          </div>
        )}

        {/* ================================= */}
        {/* CARGANDO                          */}
        {/* ================================= */}

        {loading && events.length === 0 && (
          <div className="space-y-3">
            {Array.from({ length: 2 }).map((_, index) => (
              <div
                key={index}
                className="flex animate-pulse items-center gap-4 rounded-xl border border-slate-200 p-4"
              >
                <div className="h-8 w-12 rounded bg-slate-100" />

                <div className="h-12 w-1 rounded-full bg-slate-200" />

                <div className="h-10 w-10 rounded-lg bg-slate-100" />

                <div className="flex-1 space-y-2">
                  <div className="h-3 w-24 rounded bg-slate-100" />

                  <div className="h-4 w-3/4 rounded bg-slate-200" />

                  <div className="h-3 w-1/2 rounded bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ================================= */}
        {/* SIN COMPROMISOS                   */}
        {/* ================================= */}

        {!loading && !error && events.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-4 py-10 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm">
              <CalendarCheck size={32} />
            </div>

            <h3 className="mt-4 text-sm font-semibold text-slate-700">
              No tenés compromisos para hoy
            </h3>

            <p className="mt-2 max-w-sm text-xs leading-relaxed text-slate-500">
              Las visitas, reuniones y tasaciones programadas para el día
              aparecerán automáticamente en esta sección.
            </p>

            <Link
              href="/admin/agenda?new=true"
              className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
            >
              <Plus size={15} />
              Nuevo compromiso
            </Link>
          </div>
        )}

        {/* ================================= */}
        {/* LISTADO DE COMPROMISOS            */}
        {/* ================================= */}

        {events.length > 0 && (
          <div
            className={`space-y-3 transition-opacity ${
              loading ? "opacity-60" : "opacity-100"
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xs font-semibold text-slate-700">
                Compromisos del día
              </h3>

              <span className="text-[11px] text-slate-400">
                {events.length}{" "}
                {events.length === 1 ? "compromiso" : "compromisos"}
              </span>
            </div>

            {visibleEvents.map((event) => (
              <AgendaEventCard key={event._id} event={event} compact />
            ))}

            {remainingEvents > 0 && (
              <Link
                href="/admin/agenda"
                className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 text-xs font-semibold text-blue-600 transition-colors hover:bg-blue-50"
              >
                Ver {remainingEvents}{" "}
                {remainingEvents === 1
                  ? "compromiso adicional"
                  : "compromisos adicionales"}
                <ArrowUpRight size={14} />
              </Link>
            )}
          </div>
        )}
      </div>

      {/* =================================== */}
      {/* PIE DEL COMPONENTE                  */}
      {/* =================================== */}

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/50 px-4 py-3 sm:px-5">
        <p className="flex items-center gap-1.5 text-[10px] text-slate-400">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              error ? "bg-red-500" : loading ? "bg-amber-500" : "bg-emerald-500"
            }`}
          />

          {error
            ? "Error de sincronización"
            : loading
              ? "Actualizando agenda..."
              : "Agenda sincronizada"}
        </p>

        <Link
          href="/admin/agenda?new=true"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline"
        >
          <Plus size={14} />
          Nuevo compromiso
        </Link>
      </footer>
    </section>
  );
}
