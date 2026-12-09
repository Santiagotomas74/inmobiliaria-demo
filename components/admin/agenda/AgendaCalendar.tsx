"use client";

import { useMemo } from "react";

import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  LoaderCircle,
} from "lucide-react";

import { AGENDA_EVENT_TYPES, type AgendaEvent } from "@/types/agenda";

import {
  type CalendarMonth,
  WEEK_DAYS,
  AGENDA_TYPE_CONFIG,
  buildCalendarDays,
  groupAgendaEvents,
  formatCalendarMonth,
  formatAgendaTime,
  formatAgendaDate,
  getAgendaTypeConfig,
} from "./agendaUtils";

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

type Props = {
  month: CalendarMonth;
  selectedDate: string;
  today: string;
  events: AgendaEvent[];
  loading: boolean;

  onPreviousMonth: () => void;
  onNextMonth: () => void;
  onToday: () => void;
  onSelectDate: (date: string) => void;
};

const MAX_EVENTS_PER_DAY = 2;

/* ========================================= */
/* COMPONENTE                                */
/* ========================================= */

export default function AgendaCalendar({
  month,
  selectedDate,
  today,
  events,
  loading,
  onPreviousMonth,
  onNextMonth,
  onToday,
  onSelectDate,
}: Props) {
  /* ======================================= */
  /* GENERAR CALENDARIO                      */
  /* ======================================= */

  const days = useMemo(() => buildCalendarDays(month), [month]);

  const groupedEvents = useMemo(
    () => groupAgendaEvents(events, days),
    [events, days],
  );

  /* ======================================= */
  /* RENDERIZADO                             */
  /* ======================================= */

  return (
    <section
      aria-busy={loading}
      className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
    >
      {/* ENCABEZADO */}

      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
        <div className="flex items-center gap-2">
          <CalendarDays size={19} className="text-blue-600" />

          <h2 className="text-sm font-bold text-slate-800 sm:text-lg">
            {formatCalendarMonth(month)}
          </h2>

          {loading && (
            <LoaderCircle size={15} className="animate-spin text-blue-500" />
          )}
        </div>

        {/* NAVEGACIÓN */}

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onPreviousMonth}
            aria-label="Mes anterior"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50"
          >
            <ChevronLeft size={17} />
          </button>

          <button
            type="button"
            onClick={onToday}
            className="h-8 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50"
          >
            Hoy
          </button>

          <button
            type="button"
            onClick={onNextMonth}
            aria-label="Mes siguiente"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50"
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </header>

      {/* DÍAS DE LA SEMANA */}

      <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50">
        {WEEK_DAYS.map((day) => (
          <div
            key={day}
            className="py-3 text-center text-[10px] font-semibold uppercase tracking-wide text-slate-500 sm:text-xs"
          >
            {day}
          </div>
        ))}
      </div>

      {/* CALENDARIO */}

      <div className="grid grid-cols-7">
        {days.map((day, index) => {
          const isSelected = day.date === selectedDate;

          const isToday = day.date === today;

          const dayEvents = groupedEvents.get(day.date) ?? [];

          const visibleEvents = dayEvents.slice(0, MAX_EVENTS_PER_DAY);

          const remainingEvents = Math.max(
            0,
            dayEvents.length - MAX_EVENTS_PER_DAY,
          );

          return (
            <button
              key={day.date}
              type="button"
              onClick={() => onSelectDate(day.date)}
              aria-pressed={isSelected}
              aria-label={`${formatAgendaDate(day.date)}, ${dayEvents.length} compromisos`}
              className={`
                relative flex min-h-[65px] min-w-0
                flex-col items-start gap-1
                border-b border-slate-200
                p-1 text-left outline-none
                transition-colors
                focus-visible:z-10
                focus-visible:ring-2
                focus-visible:ring-inset
                focus-visible:ring-blue-500
                sm:min-h-[100px] sm:p-2
                2xl:min-h-[112px]
                ${index % 7 !== 6 ? "border-r" : ""}
                ${
                  isSelected
                    ? "bg-blue-50 ring-1 ring-inset ring-blue-500"
                    : day.isCurrentMonth
                      ? "bg-white hover:bg-slate-50"
                      : "bg-slate-50/70 hover:bg-slate-100"
                }
              `}
            >
              {/* NÚMERO DEL DÍA */}

              <div className="flex w-full items-center justify-between gap-1">
                <span
                  className={`
                    flex h-6 w-6 shrink-0 items-center
                    justify-center rounded-full
                    text-xs font-semibold
                    ${
                      isToday
                        ? "bg-blue-600 text-white"
                        : isSelected
                          ? "text-blue-700"
                          : day.isCurrentMonth
                            ? "text-slate-700"
                            : "text-slate-400"
                    }
                  `}
                >
                  {day.day}
                </span>

                {dayEvents.length > 0 && (
                  <span className="hidden text-[9px] font-medium text-slate-400 lg:inline">
                    {dayEvents.length}
                  </span>
                )}
              </div>

              {/* EVENTOS EN ESCRITORIO */}

              <div className="hidden w-full min-w-0 space-y-1 sm:block">
                {visibleEvents.map((event) => {
                  const config = getAgendaTypeConfig(event.type);

                  return (
                    <div
                      key={`${event.source}-${event._id}`}
                      title={event.title}
                      className={`
                        min-w-0 rounded border-l-2
                        px-1.5 py-1
                        ${config.background}
                        ${config.border}
                        ${config.color}
                        ${
                          event.status === "cancelled"
                            ? "line-through opacity-50"
                            : ""
                        }
                      `}
                    >
                      <p className="truncate text-[9px] font-semibold tabular-nums">
                        {event.allDay
                          ? "Todo el día"
                          : formatAgendaTime(event.startDate)}
                      </p>

                      <p className="truncate text-[10px] font-medium">
                        {event.title}
                      </p>
                    </div>
                  );
                })}

                {remainingEvents > 0 && (
                  <p className="px-1 text-[10px] font-semibold text-blue-600">
                    +{remainingEvents} más
                  </p>
                )}
              </div>

              {/* EVENTOS EN MOBILE */}

              <div className="flex w-full flex-wrap items-center gap-1 px-1 sm:hidden">
                {dayEvents.slice(0, 4).map((event) => (
                  <span
                    key={`${event.source}-${event._id}`}
                    className={`
                        h-1.5 w-1.5 rounded-full
                        ${getAgendaTypeConfig(event.type).dot}
                        ${event.status === "cancelled" ? "opacity-40" : ""}
                      `}
                  />
                ))}

                {dayEvents.length > 4 && (
                  <span className="text-[9px] font-medium text-slate-500">
                    +{dayEvents.length - 4}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* LEYENDA */}

      <footer className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4">
        {AGENDA_EVENT_TYPES.map((type) => {
          const config = AGENDA_TYPE_CONFIG[type];

          return (
            <div key={type} className="flex items-center gap-1.5">
              <span className={`h-2 w-2 shrink-0 rounded-full ${config.dot}`} />

              <span className="text-[10px] text-slate-500 sm:text-xs">
                {config.label}
              </span>
            </div>
          );
        })}
      </footer>
    </section>
  );
}
