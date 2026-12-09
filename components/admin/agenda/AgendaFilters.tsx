"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";

import {
  AGENDA_EVENT_TYPES,
  AGENDA_EVENT_STATUSES,
  AGENDA_EVENT_SOURCES,
  type AgendaEventType,
  type AgendaEventStatus,
  type AgendaEventSource,
} from "@/types/agenda";

import {
  AGENDA_TYPE_CONFIG,
  AGENDA_STATUS_LABELS,
  AGENDA_SOURCE_LABELS,
} from "./agendaUtils";

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

export type AgendaFilterValues = {
  search: string;
  type: AgendaEventType | "";
  status: AgendaEventStatus | "";
  source: AgendaEventSource | "";
};

export const INITIAL_AGENDA_FILTERS: AgendaFilterValues = {
  search: "",
  type: "",
  status: "",
  source: "",
};

type Props = {
  filters: AgendaFilterValues;

  onChange: (values: Partial<AgendaFilterValues>) => void;

  onReset: () => void;
};

const selectClass =
  "h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

/* ========================================= */
/* COMPONENTE                                */
/* ========================================= */

export default function AgendaFilters({ filters, onChange, onReset }: Props) {
  const hasFilters = Boolean(
    filters.search || filters.type || filters.status || filters.source,
  );

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      {/* ENCABEZADO */}

      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={16} className="text-slate-500" />

          <h2 className="text-sm font-semibold text-slate-800">
            Filtrar compromisos
          </h2>
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={onReset}
            className="flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
          >
            <X size={13} />
            Limpiar filtros
          </button>
        )}
      </div>

      {/* FILTROS */}

      <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {/* BUSCADOR */}

        <div className="relative xl:col-span-2">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="search"
            aria-label="Buscar compromisos"
            placeholder="Buscar cliente, compromiso..."
            maxLength={150}
            value={filters.search}
            onChange={(event) =>
              onChange({
                search: event.target.value,
              })
            }
            className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-700 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        {/* TIPO */}

        <select
          aria-label="Tipo de compromiso"
          value={filters.type}
          onChange={(event) =>
            onChange({
              type: event.target.value as AgendaFilterValues["type"],
            })
          }
          className={selectClass}
        >
          <option value="">Todos los tipos</option>

          {AGENDA_EVENT_TYPES.map((type) => (
            <option key={type} value={type}>
              {AGENDA_TYPE_CONFIG[type].label}
            </option>
          ))}
        </select>

        {/* ESTADO */}

        <select
          aria-label="Estado del compromiso"
          value={filters.status}
          onChange={(event) =>
            onChange({
              status: event.target.value as AgendaFilterValues["status"],
            })
          }
          className={selectClass}
        >
          <option value="">Todos los estados</option>

          {AGENDA_EVENT_STATUSES.map((status) => (
            <option key={status} value={status}>
              {AGENDA_STATUS_LABELS[status]}
            </option>
          ))}
        </select>

        {/* ORIGEN */}

        <select
          aria-label="Origen del compromiso"
          value={filters.source}
          onChange={(event) =>
            onChange({
              source: event.target.value as AgendaFilterValues["source"],
            })
          }
          className={selectClass}
        >
          <option value="">Todos los orígenes</option>

          {AGENDA_EVENT_SOURCES.map((source) => (
            <option key={source} value={source}>
              {AGENDA_SOURCE_LABELS[source]}
            </option>
          ))}
        </select>
      </div>
    </section>
  );
}
