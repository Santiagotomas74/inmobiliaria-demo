"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { useRouter, useSearchParams } from "next/navigation";

import {
  AlertCircle,
  CalendarDays,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import { getAgendaEvents, getAgendaEventById } from "@/services/agendaService";
import { toast } from "sonner";

import type { AgendaEvent, AgendaStats } from "@/types/agenda";

import AgendaHeader from "./AgendaHeader";
import AgendaSummary from "./AgendaSummary";
import AgendaFilters from "./AgendaFilters";
import AgendaCalendar from "./AgendaCalendar";
import AgendaDayEvents from "./AgendaDayEvents";
import AgendaEventForm from "./AgendaEventForm";
import AgendaEventDetail from "./AgendaEventDetail";

import {
  INITIAL_AGENDA_FILTERS,
  type AgendaFilterValues,
} from "./AgendaFilters";

import {
  type CalendarMonth,
  getDateKey,
  getTodayDateKey,
  getCalendarMonth,
  changeCalendarMonth,
  createDateKey,
  addCalendarDays,
  buildCalendarDays,
  getMonthRange,
  getEventsForDate,
} from "./agendaUtils";

/* ========================================= */
/* CONFIGURACIÓN                             */
/* ========================================= */

const REFRESH_INTERVAL = 60_000;

const INITIAL_STATS: AgendaStats = {
  total: 0,
  scheduled: 0,
  confirmed: 0,
  completed: 0,
  cancelled: 0,
  pending: 0,
};

/* ========================================= */
/* ESTADÍSTICAS                              */
/* ========================================= */

function calculateStats(events: AgendaEvent[]): AgendaStats {
  const stats: AgendaStats = {
    ...INITIAL_STATS,
    total: events.length,
  };

  for (const event of events) {
    switch (event.status) {
      case "scheduled":
        stats.scheduled++;
        break;

      case "confirmed":
        stats.confirmed++;
        break;

      case "completed":
        stats.completed++;
        break;

      case "cancelled":
        stats.cancelled++;
        break;
    }
  }

  stats.pending = stats.scheduled + stats.confirmed;

  return stats;
}
/* ========================================= */
/* VALIDAR FECHA DE NAVEGACIÓN               */
/* ========================================= */

function isValidNavigationDate(value: string | null): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T12:00:00Z`);

  if (Number.isNaN(date.getTime())) {
    return false;
  }

  return date.toISOString().slice(0, 10) === value;
}
/* ========================================= */
/* COMPONENTE PRINCIPAL                      */
/* ========================================= */

export default function AgendaView() {
  /* ======================================= */
  /* NAVEGACIÓN                              */
  /* ======================================= */

  const router = useRouter();

  const searchParams = useSearchParams();
  const dateFromUrl = searchParams.get("date");

  const eventIdFromUrl = searchParams.get("event");
  /* ======================================= */
  /* GESTIÓN DE COMPROMISOS                  */
  /* ======================================= */

  const [formOpen, setFormOpen] = useState(false);

  const [editingEvent, setEditingEvent] = useState<AgendaEvent | null>(null);

  const [selectedEvent, setSelectedEvent] = useState<AgendaEvent | null>(null);

  /* ======================================= */
  /* ESTADOS DE FECHAS                       */
  /* ======================================= */

  const [today, setToday] = useState("");

  const [selectedDate, setSelectedDate] = useState("");

  const [month, setMonth] = useState<CalendarMonth | null>(null);

  /* ======================================= */
  /* ESTADOS DE EVENTOS                      */
  /* ======================================= */

  const [events, setEvents] = useState<AgendaEvent[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);

  /* ======================================= */
  /* FILTROS                                 */
  /* ======================================= */

  const [filters, setFilters] = useState<AgendaFilterValues>(
    INITIAL_AGENDA_FILTERS,
  );

  const [debouncedSearch, setDebouncedSearch] = useState("");

  /* ======================================= */
  /* INICIALIZAR FECHAS                      */
  /* ======================================= */

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const currentDate = getTodayDateKey();

      setToday(currentDate);

      setSelectedDate(currentDate);

      setMonth(getCalendarMonth(currentDate));
    }, 0);

    return () => {
      window.clearTimeout(timeout);
    };
  }, []);

  /* ======================================= */
  /* ABRIR FORMULARIO DESDE DASHBOARD        */
  /* ======================================= */

  useEffect(() => {
    if (!selectedDate || searchParams.get("new") !== "true") {
      return;
    }

    const timeout = window.setTimeout(() => {
      setEditingEvent(null);

      setSelectedEvent(null);

      setFormOpen(true);

      const params = new URLSearchParams(searchParams.toString());

      params.delete("new");

      const query = params.toString();

      router.replace(query ? `/admin/agenda?${query}` : "/admin/agenda", {
        scroll: false,
      });
    }, 0);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [selectedDate, searchParams, router]);
  /* ======================================= */
  /* NAVEGACIÓN DESDE NOTIFICACIONES         */
  /* ======================================= */

  useEffect(() => {
    if (!dateFromUrl && !eventIdFromUrl) {
      return;
    }

    const controller = new AbortController();

    const timeout = window.setTimeout(async () => {
      try {
        let targetDate = isValidNavigationDate(dateFromUrl)
          ? dateFromUrl
          : getTodayDateKey();

        let targetEvent: AgendaEvent | null = null;

        /* ================================= */
        /* OBTENER COMPROMISO                */
        /* ================================= */

        if (eventIdFromUrl) {
          targetEvent = await getAgendaEventById(
            eventIdFromUrl,
            controller.signal,
          );

          if (controller.signal.aborted) {
            return;
          }

          const eventDate = getDateKey(targetEvent.startDate);

          if (isValidNavigationDate(eventDate)) {
            targetDate = eventDate;
          }
        }

        if (controller.signal.aborted) {
          return;
        }

        /* ================================= */
        /* ACTUALIZAR CALENDARIO             */
        /* ================================= */

        setToday(getTodayDateKey());

        setSelectedDate(targetDate);

        setMonth(getCalendarMonth(targetDate));

        /* ================================= */
        /* RESTABLECER FILTROS               */
        /* ================================= */

        setFilters(INITIAL_AGENDA_FILTERS);

        setDebouncedSearch("");

        /* ================================= */
        /* ACTUALIZAR COMPROMISOS            */
        /* ================================= */

        setRefreshKey((previous) => previous + 1);

        /* ================================= */
        /* CERRAR FORMULARIOS                */
        /* ================================= */

        setFormOpen(false);

        setEditingEvent(null);

        /* ================================= */
        /* ABRIR DETALLE                     */
        /* ================================= */

        setSelectedEvent(targetEvent);
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        toast.error(
          error instanceof Error
            ? error.message
            : "No se pudo abrir el compromiso",
        );
      } finally {
        if (!controller.signal.aborted) {
          router.replace("/admin/agenda", {
            scroll: false,
          });
        }
      }
    }, 0);

    return () => {
      window.clearTimeout(timeout);

      controller.abort();
    };
  }, [dateFromUrl, eventIdFromUrl, router]);

  /* ======================================= */
  /* DEBOUNCE DEL BUSCADOR                   */
  /* ======================================= */

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedSearch(filters.search.trim());
    }, 350);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [filters.search]);

  /* ======================================= */
  /* ACTUALIZACIÓN MANUAL                    */
  /* ======================================= */

  const handleRefresh = useCallback(() => {
    setToday(getTodayDateKey());

    setRefreshKey((previous) => previous + 1);
  }, []);

  /* ======================================= */
  /* ACTUALIZACIÓN AUTOMÁTICA                */
  /* ======================================= */

  useEffect(() => {
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        handleRefresh();
      }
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
  /* RANGO VISIBLE DEL CALENDARIO            */
  /* ======================================= */

  const visibleRange = useMemo(() => {
    if (!month) {
      return null;
    }

    const days = buildCalendarDays(month);

    if (days.length === 0) {
      return null;
    }

    return {
      from: days[0].date,

      to: days[days.length - 1].date,
    };
  }, [month]);

  /* ======================================= */
  /* CARGAR COMPROMISOS                      */
  /* ======================================= */

  useEffect(() => {
    if (!visibleRange) {
      return;
    }

    const controller = new AbortController();

    const timeout = window.setTimeout(async () => {
      setLoading(true);

      setError("");

      try {
        const response = await getAgendaEvents(
          {
            from: visibleRange.from,

            to: visibleRange.to,

            type: filters.type || undefined,

            status: filters.status || undefined,

            source: filters.source || undefined,

            search: debouncedSearch || undefined,
          },
          controller.signal,
        );

        if (controller.signal.aborted) {
          return;
        }

        setEvents(response.data);
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        setEvents([]);

        setError(
          error instanceof Error
            ? error.message
            : "No se pudo cargar la agenda",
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
  }, [
    visibleRange,
    filters.type,
    filters.status,
    filters.source,
    debouncedSearch,
    refreshKey,
  ]);

  /* ======================================= */
  /* COMPROMISOS DEL MES                     */
  /* ======================================= */

  const monthEvents = useMemo(() => {
    if (!month) {
      return [];
    }

    const range = getMonthRange(month);

    const start = new Date(`${range.from}T00:00:00-03:00`).getTime();

    const end = new Date(
      `${addCalendarDays(range.to, 1)}T00:00:00-03:00`,
    ).getTime();

    return events.filter((event) => {
      const eventStart = new Date(event.startDate).getTime();

      if (!event.endDate) {
        return eventStart >= start && eventStart < end;
      }

      const eventEnd = new Date(event.endDate).getTime();

      return eventStart < end && eventEnd > start;
    });
  }, [events, month]);

  /* ======================================= */
  /* ESTADÍSTICAS DEL MES                    */
  /* ======================================= */

  const stats = useMemo(() => calculateStats(monthEvents), [monthEvents]);

  /* ======================================= */
  /* COMPROMISOS DEL DÍA                     */
  /* ======================================= */

  const dayEvents = useMemo(() => {
    if (!selectedDate) {
      return [];
    }

    return getEventsForDate(events, selectedDate);
  }, [events, selectedDate]);

  /* ======================================= */
  /* SELECCIONAR FECHA                       */
  /* ======================================= */

  function handleSelectDate(date: string) {
    const nextMonth = getCalendarMonth(date);

    setSelectedDate(date);

    if (
      !month ||
      month.year !== nextMonth.year ||
      month.month !== nextMonth.month
    ) {
      setLoading(true);

      setEvents([]);

      setMonth(nextMonth);
    }
  }

  /* ======================================= */
  /* NAVEGAR ENTRE MESES                     */
  /* ======================================= */

  function handleChangeMonth(amount: number) {
    if (!month) {
      return;
    }

    const nextMonth = changeCalendarMonth(month, amount);

    setLoading(true);

    setEvents([]);

    setMonth(nextMonth);

    setSelectedDate(createDateKey(nextMonth.year, nextMonth.month, 1));
  }

  /* ======================================= */
  /* NAVEGAR ENTRE DÍAS                      */
  /* ======================================= */

  function handleChangeDay(amount: number) {
    if (!selectedDate) {
      return;
    }

    handleSelectDate(addCalendarDays(selectedDate, amount));
  }

  /* ======================================= */
  /* VOLVER A HOY                            */
  /* ======================================= */

  function handleToday() {
    const currentDate = getTodayDateKey();

    setToday(currentDate);

    handleSelectDate(currentDate);
  }

  /* ======================================= */
  /* MODIFICAR FILTROS                       */
  /* ======================================= */

  function handleFiltersChange(values: Partial<AgendaFilterValues>) {
    setFilters((previous) => ({
      ...previous,
      ...values,
    }));
  }

  function handleResetFilters() {
    setFilters(INITIAL_AGENDA_FILTERS);

    setDebouncedSearch("");
  }

  /* ======================================= */
  /* CREAR COMPROMISO                        */
  /* ======================================= */

  function handleCreateEvent() {
    setSelectedEvent(null);

    setEditingEvent(null);

    setFormOpen(true);
  }

  /* ======================================= */
  /* SELECCIONAR COMPROMISO                  */
  /* ======================================= */

  function handleSelectEvent(event: AgendaEvent) {
    setSelectedEvent(event);
  }

  /* ======================================= */
  /* EDITAR COMPROMISO                       */
  /* ======================================= */

  function handleEditEvent(event: AgendaEvent) {
    if (event.source === "valuation") {
      return;
    }

    setSelectedEvent(null);

    setEditingEvent(event);

    setFormOpen(true);
  }

  /* ======================================= */
  /* CERRAR FORMULARIO                       */
  /* ======================================= */

  function handleCloseForm() {
    setFormOpen(false);

    setEditingEvent(null);
  }

  /* ======================================= */
  /* COMPROMISO GUARDADO                     */
  /* ======================================= */

  function handleEventSaved(event: AgendaEvent) {
    setFormOpen(false);

    setEditingEvent(null);

    setSelectedEvent(null);

    const eventDate = getDateKey(event.startDate);

    if (eventDate) {
      handleSelectDate(eventDate);
    }

    handleResetFilters();

    handleRefresh();
  }

  /* ======================================= */
  /* COMPROMISO ACTUALIZADO                  */
  /* ======================================= */

  function handleEventUpdated(event: AgendaEvent) {
    setSelectedEvent(event);

    setEvents((previous) =>
      previous.map((item) =>
        item._id === event._id && item.source === event.source ? event : item,
      ),
    );

    handleRefresh();
  }

  /* ======================================= */
  /* COMPROMISO ELIMINADO                    */
  /* ======================================= */

  function handleEventDeleted() {
    setSelectedEvent(null);

    handleRefresh();
  }

  /* ======================================= */
  /* CARGA INICIAL                           */
  /* ======================================= */

  if (!month || !selectedDate) {
    return (
      <div className="flex min-h-[450px] flex-col items-center justify-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <CalendarDays size={30} />
        </div>

        <div className="flex items-center gap-2 text-sm text-slate-500">
          <LoaderCircle size={17} className="animate-spin" />
          Preparando agenda...
        </div>
      </div>
    );
  }

  /* ======================================= */
  /* RENDERIZADO                             */
  /* ======================================= */

  return (
    <div className="mx-auto min-w-0 max-w-[1800px] space-y-5 pb-6">
      {/* ENCABEZADO */}

      <AgendaHeader
        loading={loading}
        onRefresh={handleRefresh}
        onCreate={handleCreateEvent}
      />

      {/* ESTADÍSTICAS */}

      <AgendaSummary stats={stats} loading={loading} />

      {/* FILTROS */}

      <AgendaFilters
        filters={filters}
        onChange={handleFiltersChange}
        onReset={handleResetFilters}
      />

      {/* ERROR */}

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4"
        >
          <div className="flex items-start gap-3">
            <AlertCircle size={20} className="shrink-0 text-red-600" />

            <div>
              <p className="text-sm font-semibold text-red-800">
                Error al cargar la agenda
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
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Reintentar
          </button>
        </div>
      )}

      {/* CALENDARIO Y COMPROMISOS */}

      <div className="grid min-w-0 grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(320px,1fr)] 2xl:grid-cols-[minmax(0,2fr)_minmax(360px,1fr)]">
        <AgendaCalendar
          month={month}
          selectedDate={selectedDate}
          today={today}
          events={events}
          loading={loading}
          onPreviousMonth={() => handleChangeMonth(-1)}
          onNextMonth={() => handleChangeMonth(1)}
          onToday={handleToday}
          onSelectDate={handleSelectDate}
        />

        <AgendaDayEvents
          selectedDate={selectedDate}
          today={today}
          events={dayEvents}
          loading={loading}
          error={error}
          onPreviousDay={() => handleChangeDay(-1)}
          onNextDay={() => handleChangeDay(1)}
          onCreate={handleCreateEvent}
          onSelectEvent={handleSelectEvent}
        />
      </div>

      {/* INFORMACIÓN DE SINCRONIZACIÓN */}

      <footer className="flex flex-wrap items-center justify-between gap-3 px-1 text-[11px] text-slate-400">
        <div className="flex items-center gap-2">
          <span
            className={`h-2 w-2 rounded-full ${
              error ? "bg-red-500" : loading ? "bg-amber-500" : "bg-emerald-500"
            }`}
          />

          {error
            ? "Error de sincronización"
            : loading
              ? "Actualizando compromisos..."
              : "Agenda sincronizada"}
        </div>

        <span>Zona horaria: Buenos Aires, Argentina</span>
      </footer>

      {/* FORMULARIO DE COMPROMISOS */}

      {formOpen && (
        <AgendaEventForm
          key={editingEvent?._id ?? "new-event"}
          selectedDate={selectedDate}
          event={editingEvent ?? undefined}
          onClose={handleCloseForm}
          onSaved={handleEventSaved}
        />
      )}

      {/* DETALLE DEL COMPROMISO */}

      {selectedEvent && !formOpen && (
        <AgendaEventDetail
          key={`${selectedEvent.source}-${selectedEvent._id}`}
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onEdit={handleEditEvent}
          onUpdated={handleEventUpdated}
          onDeleted={handleEventDeleted}
        />
      )}
    </div>
  );
}
