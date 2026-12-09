"use client";

import {
  MapPin,
  UserRound,
  Clock3,
  ChevronRight,
  Building2,
  Link2,
} from "lucide-react";

import type { AgendaEvent } from "@/types/agenda";

import {
  getAgendaTypeConfig,
  formatAgendaTime,
  formatAgendaTimeRange,
  AGENDA_STATUS_LABELS,
  AGENDA_STATUS_STYLES,
  AGENDA_SOURCE_LABELS,
} from "./agendaUtils";

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

type Props = {
  event: AgendaEvent;

  onClick?: (event: AgendaEvent) => void;

  compact?: boolean;
};

/* ========================================= */
/* COMPONENTE                                */
/* ========================================= */

export default function AgendaEventCard({
  event,
  onClick,
  compact = false,
}: Props) {
  const config = getAgendaTypeConfig(event.type);

  const Icon = config.icon;

  const cancelled = event.status === "cancelled";

  const completed = event.status === "completed";

  return (
    <article
      className={`group relative flex min-w-0 items-start gap-3 rounded-xl border border-slate-200 bg-white p-3 transition-colors sm:gap-4 sm:p-4 ${
        onClick
          ? "cursor-pointer hover:border-blue-200 hover:bg-slate-50/60"
          : ""
      } ${cancelled ? "opacity-60" : ""}`}
    >
      {/* HORARIO */}

      <div className="w-12 shrink-0 pt-1 text-center sm:w-14">
        {event.allDay ? (
          <span className="text-[10px] font-semibold leading-tight text-slate-600">
            Todo el día
          </span>
        ) : (
          <>
            <p className="text-sm font-bold tabular-nums text-slate-800 sm:text-base">
              {formatAgendaTime(event.startDate)}
            </p>

            <p className="mt-0.5 text-[10px] text-slate-400">
              {event.endDate ? formatAgendaTime(event.endDate) : "hs."}
            </p>
          </>
        )}
      </div>

      {/* SEPARADOR */}

      <div
        className={`w-1 shrink-0 self-stretch rounded-full ${
          cancelled ? "bg-red-300" : completed ? "bg-emerald-500" : config.dot
        }`}
      />

      {/* ICONO */}

      <div
        className={`hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg sm:flex ${config.background} ${config.color}`}
      >
        <Icon size={20} />
      </div>

      {/* INFORMACIÓN */}

      <div className="min-w-0 flex-1">
        {/* TÍTULO Y ESTADO */}

        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <p
              className={`flex items-center gap-1.5 text-[10px] font-semibold ${config.color}`}
            >
              <Icon size={12} className="sm:hidden" />

              {config.label}
            </p>

            <h3
              className={`mt-1 break-words text-sm font-semibold leading-snug text-slate-800 ${
                cancelled ? "line-through" : ""
              }`}
            >
              {onClick ? (
                <button
                  type="button"
                  onClick={() => onClick(event)}
                  className="text-left outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-blue-500"
                >
                  {event.title}
                </button>
              ) : (
                event.title
              )}
            </h3>
          </div>

          <span
            className={`shrink-0 rounded-md border px-2 py-1 text-[10px] font-semibold ${AGENDA_STATUS_STYLES[event.status]}`}
          >
            {AGENDA_STATUS_LABELS[event.status]}
          </span>
        </div>

        {/* DATOS */}

        <div className="mt-2 space-y-1.5">
          {event.clientName && (
            <p className="flex items-start gap-1.5 text-xs text-slate-600">
              <UserRound size={13} className="mt-0.5 shrink-0 text-slate-400" />

              <span className="break-words">{event.clientName}</span>
            </p>
          )}

          {event.location && (
            <p className="flex items-start gap-1.5 text-xs text-slate-500">
              <MapPin size={13} className="mt-0.5 shrink-0 text-slate-400" />

              <span className="break-words">{event.location}</span>
            </p>
          )}

          {event.propertyTitle && (
            <p className="flex items-start gap-1.5 text-xs text-slate-500">
              <Building2 size={13} className="mt-0.5 shrink-0 text-slate-400" />

              <span className="break-words">{event.propertyTitle}</span>
            </p>
          )}

          {!compact && (
            <p className="flex items-center gap-1.5 text-xs text-slate-500">
              <Clock3 size={13} className="shrink-0 text-slate-400" />

              {formatAgendaTimeRange(
                event.startDate,
                event.endDate,
                event.allDay,
              )}
            </p>
          )}
        </div>

        {/* DESCRIPCIÓN */}

        {!compact && event.description && (
          <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-500">
            {event.description}
          </p>
        )}

        {/* ORIGEN */}

        {event.source !== "manual" && (
          <div className="mt-2.5 inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-500">
            <Link2 size={11} />

            {AGENDA_SOURCE_LABELS[event.source] ?? "Evento vinculado"}
          </div>
        )}
      </div>

      {/* FLECHA */}

      {onClick && (
        <ChevronRight
          size={17}
          className="hidden shrink-0 self-center text-slate-400 transition-colors group-hover:text-blue-600 sm:block"
        />
      )}
    </article>
  );
}
