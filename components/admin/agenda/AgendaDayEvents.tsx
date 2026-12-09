"use client";

import {
  CalendarCheck,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Plus,
} from "lucide-react";

import type { AgendaEvent } from "@/types/agenda";

import AgendaEventCard from "./AgendaEventCard";

import { formatAgendaDate, sortAgendaEvents } from "./agendaUtils";

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

type Props = {
  selectedDate: string;
  today: string;
  events: AgendaEvent[];
  loading: boolean;
  error?: string;

  onPreviousDay: () => void;
  onNextDay: () => void;

  onCreate?: () => void;

  onSelectEvent?: (event: AgendaEvent) => void;
};

/* ========================================= */
/* COMPONENTE                                */
/* ========================================= */

export default function AgendaDayEvents({
  selectedDate,
  today,
  events,
  loading,
  error,
  onPreviousDay,
  onNextDay,
  onCreate,
  onSelectEvent,
}: Props) {
  const sortedEvents = sortAgendaEvents(events);

  const pending = events.filter(
    (event) => event.status === "scheduled" || event.status === "confirmed",
  ).length;

  const completed = events.filter(
    (event) => event.status === "completed",
  ).length;

  const cancelled = events.filter(
    (event) => event.status === "cancelled",
  ).length;

  return (
    <section
      aria-busy={loading}
      className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
    >
      {/* ENCABEZADO */}

      <header className="border-b border-slate-100 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <CalendarDays size={19} className="shrink-0 text-blue-600" />

            <h2 className="text-sm font-semibold text-slate-800">
              Compromisos del día
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={onPreviousDay}
              aria-label="Día anterior"
              className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50"
            >
              <ChevronLeft size={15} />
            </button>

            <button
              type="button"
              onClick={onNextDay}
              aria-label="Día siguiente"
              className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>

        <p className="mt-3 text-sm font-semibold text-slate-800">
          {formatAgendaDate(selectedDate)}
        </p>

        {selectedDate === today && (
          <span className="mt-2 inline-flex rounded-md bg-blue-50 px-2 py-1 text-[10px] font-semibold text-blue-600">
            Hoy
          </span>
        )}
      </header>

      {/* ESTADÍSTICAS DEL DÍA */}

      <div className="grid grid-cols-3 gap-2 border-b border-slate-100 p-3">
        <div className="rounded-lg bg-blue-50 p-2 text-center">
          <p className="text-lg font-bold text-blue-700">
            {loading ? "—" : pending}
          </p>

          <p className="text-[10px] text-blue-600">Pendientes</p>
        </div>

        <div className="rounded-lg bg-emerald-50 p-2 text-center">
          <p className="text-lg font-bold text-emerald-700">
            {loading ? "—" : completed}
          </p>

          <p className="text-[10px] text-emerald-600">Realizados</p>
        </div>

        <div className="rounded-lg bg-red-50 p-2 text-center">
          <p className="text-lg font-bold text-red-600">
            {loading ? "—" : cancelled}
          </p>

          <p className="text-[10px] text-red-500">Cancelados</p>
        </div>
      </div>

      {/* LISTADO */}

      <div className="space-y-3 p-3 sm:p-4">
        {/* CARGANDO */}

        {loading && (
          <div className="space-y-3">
            {Array.from({ length: 2 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse rounded-xl border border-slate-200 p-4"
              >
                <div className="h-3 w-20 rounded bg-slate-100" />

                <div className="mt-3 h-4 w-3/4 rounded bg-slate-200" />

                <div className="mt-3 h-3 w-1/2 rounded bg-slate-100" />
              </div>
            ))}
          </div>
        )}

        {/* ERROR */}

        {!loading && error && (
          <div className="rounded-lg border border-red-100 bg-red-50 p-4 text-center">
            <p className="text-xs font-medium text-red-700">
              No se pudieron cargar los compromisos.
            </p>
          </div>
        )}

        {/* SIN COMPROMISOS */}

        {!loading && !error && sortedEvents.length === 0 && (
          <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-4 py-10 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white text-slate-400 shadow-sm">
              <CalendarCheck size={28} />
            </div>

            <h3 className="mt-4 text-sm font-semibold text-slate-700">
              Sin compromisos
            </h3>

            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              No hay compromisos que coincidan con esta fecha y los filtros
              seleccionados.
            </p>
          </div>
        )}

        {/* COMPROMISOS */}

        {!loading &&
          !error &&
          sortedEvents.map((event) => (
            <AgendaEventCard
              key={`${event.source}-${event._id}`}
              event={event}
              compact
              onClick={onSelectEvent}
            />
          ))}
      </div>

      {/* ACCIÓN INFERIOR */}

      <footer className="border-t border-slate-100 p-3">
        <button
          type="button"
          onClick={onCreate}
          disabled={!onCreate}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2.5 text-xs font-semibold text-blue-600 transition-colors hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={15} />
          Agregar compromiso
        </button>
      </footer>
    </section>
  );
}
