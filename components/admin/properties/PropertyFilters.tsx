"use client";

import { useState } from "react";

import {
  Search,
  SlidersHorizontal,
  X,
  ChevronDown,
  RotateCcw,
} from "lucide-react";

import {
  PROPERTY_TYPES,
  PROPERTY_OPERATIONS,
  PROPERTY_STATUSES,
  PROPERTY_CURRENCIES,
  type PropertyFilters as Filters,
  type PropertyType,
  type PropertyOperation,
  type PropertyStatus,
  type PropertyCurrency,
} from "@/types/property";

type Props = {
  filters: Filters;
  search: string;
  onSearchChange: (value: string) => void;
  onChange: (filters: Partial<Filters>) => void;
  onReset: () => void;
};

const selectClass = `
  h-10 w-full rounded-lg border border-slate-200
  bg-white px-3 text-xs text-slate-700
  outline-none transition-colors
  focus:border-blue-500 focus:ring-2 focus:ring-blue-100
`;

const inputClass = selectClass;

const labelClass = "mb-1.5 block text-xs font-medium text-slate-600";

const typeLabels: Record<PropertyType, string> = {
  casa: "Casa",
  departamento: "Departamento",
  ph: "PH",
  terreno: "Terreno",
  local: "Local comercial",
  oficina: "Oficina",
  galpon: "Galpón",
  quinta: "Quinta",
  duplex: "Dúplex",
  cochera: "Cochera",
  otro: "Otro",
};

const operationLabels: Record<PropertyOperation, string> = {
  venta: "Venta",
  alquiler: "Alquiler",
  alquiler_temporario: "Alquiler temporario",
};

const statusLabels: Record<PropertyStatus, string> = {
  disponible: "Disponible",
  reservada: "Reservada",
  vendida: "Vendida",
  alquilada: "Alquilada",
};

function parseNumber(value: string) {
  if (value === "") return undefined;

  const number = Number(value);

  return Number.isFinite(number) ? Math.max(0, number) : undefined;
}

export default function PropertyFilters({
  filters,
  search,
  onSearchChange,
  onChange,
  onReset,
}: Props) {
  const [expanded, setExpanded] = useState(false);

  const activeFilters = [
    filters.type,
    filters.operation,
    filters.status,
    filters.currency,
    filters.city,
    filters.active,
    filters.featured,
    filters.minPrice,
    filters.maxPrice,
    filters.bedrooms,
  ].filter(
    (value) => value !== undefined && value !== null && value !== "",
  ).length;

  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
      {/* FILTROS PRINCIPALES */}

      <div className="flex flex-wrap items-center gap-3 p-4">
        {/* BUSCADOR */}

        <div className="relative min-w-[200px] flex-1">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Buscar por título, dirección o localidad..."
            className="
              h-10 w-full rounded-lg border border-slate-200
              bg-slate-50 pl-10 pr-9 text-xs
              text-slate-800 outline-none
              placeholder:text-slate-400
              focus:border-blue-500 focus:bg-white
              focus:ring-2 focus:ring-blue-100
            "
          />

          {search && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Limpiar búsqueda"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            >
              <X size={15} />
            </button>
          )}
        </div>

        {/* OPERACIÓN */}

        <select
          aria-label="Filtrar por operación"
          value={filters.operation ?? ""}
          onChange={(event) =>
            onChange({
              operation: (event.target.value as PropertyOperation) || undefined,
            })
          }
          className={`${selectClass} sm:w-[170px]`}
        >
          <option value="">Todas las operaciones</option>

          {PROPERTY_OPERATIONS.map((operation) => (
            <option key={operation} value={operation}>
              {operationLabels[operation]}
            </option>
          ))}
        </select>

        {/* ESTADO */}

        <select
          aria-label="Filtrar por estado"
          value={filters.status ?? ""}
          onChange={(event) =>
            onChange({
              status: (event.target.value as PropertyStatus) || undefined,
            })
          }
          className={`${selectClass} sm:w-[150px]`}
        >
          <option value="">Todos los estados</option>

          {PROPERTY_STATUSES.map((status) => (
            <option key={status} value={status}>
              {statusLabels[status]}
            </option>
          ))}
        </select>

        {/* FILTROS AVANZADOS */}

        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((previous) => !previous)}
          className={`
            flex h-10 items-center gap-2 rounded-lg
            border px-3 text-xs font-medium
            transition-colors
            ${
              expanded || activeFilters > 0
                ? "border-blue-200 bg-blue-50 text-blue-700"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }
          `}
        >
          <SlidersHorizontal size={16} />
          Filtros
          {activeFilters > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] text-white">
              {activeFilters}
            </span>
          )}
          <ChevronDown
            size={14}
            className={`transition-transform ${expanded ? "rotate-180" : ""}`}
          />
        </button>
      </div>

      {/* FILTROS AVANZADOS */}

      {expanded && (
        <div className="border-t border-slate-100 bg-slate-50/60 p-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {/* TIPO */}

            <label>
              <span className={labelClass}>Tipo de propiedad</span>

              <select
                value={filters.type ?? ""}
                onChange={(event) =>
                  onChange({
                    type: (event.target.value as PropertyType) || undefined,
                  })
                }
                className={selectClass}
              >
                <option value="">Todos los tipos</option>

                {PROPERTY_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {typeLabels[type]}
                  </option>
                ))}
              </select>
            </label>

            {/* LOCALIDAD */}

            <label>
              <span className={labelClass}>Localidad</span>

              <input
                type="text"
                value={filters.city ?? ""}
                placeholder="Ej. San Miguel"
                onChange={(event) =>
                  onChange({
                    city: event.target.value || undefined,
                  })
                }
                className={inputClass}
              />
            </label>

            {/* MONEDA */}

            <label>
              <span className={labelClass}>Moneda</span>

              <select
                value={filters.currency ?? ""}
                onChange={(event) =>
                  onChange({
                    currency:
                      (event.target.value as PropertyCurrency) || undefined,
                  })
                }
                className={selectClass}
              >
                <option value="">Todas las monedas</option>

                {PROPERTY_CURRENCIES.map((currency) => (
                  <option key={currency} value={currency}>
                    {currency === "USD"
                      ? "Dólares (USD)"
                      : "Pesos argentinos (ARS)"}
                  </option>
                ))}
              </select>
            </label>

            {/* VISIBILIDAD */}

            <label>
              <span className={labelClass}>Visibilidad</span>

              <select
                value={
                  filters.active === undefined ? "" : String(filters.active)
                }
                onChange={(event) =>
                  onChange({
                    active:
                      event.target.value === ""
                        ? undefined
                        : event.target.value === "true",
                  })
                }
                className={selectClass}
              >
                <option value="">Todas</option>
                <option value="true">Activas</option>
                <option value="false">Desactivadas</option>
              </select>
            </label>

            {/* PRECIO MÍNIMO */}

            <label>
              <span className={labelClass}>Precio mínimo</span>

              <input
                type="number"
                min={0}
                disabled={!filters.currency}
                value={filters.minPrice ?? ""}
                placeholder="Sin mínimo"
                onChange={(event) =>
                  onChange({
                    minPrice: parseNumber(event.target.value),
                  })
                }
                className={`${inputClass} disabled:opacity-50`}
              />
            </label>

            {/* PRECIO MÁXIMO */}

            <label>
              <span className={labelClass}>Precio máximo</span>

              <input
                type="number"
                min={0}
                disabled={!filters.currency}
                value={filters.maxPrice ?? ""}
                placeholder="Sin máximo"
                onChange={(event) =>
                  onChange({
                    maxPrice: parseNumber(event.target.value),
                  })
                }
                className={`${inputClass} disabled:opacity-50`}
              />
            </label>

            {/* DORMITORIOS */}

            <label>
              <span className={labelClass}>Dormitorios</span>

              <select
                value={filters.bedrooms ?? ""}
                onChange={(event) =>
                  onChange({
                    bedrooms: parseNumber(event.target.value),
                  })
                }
                className={selectClass}
              >
                <option value="">Cualquier cantidad</option>
                <option value="1">1 o más</option>
                <option value="2">2 o más</option>
                <option value="3">3 o más</option>
                <option value="4">4 o más</option>
                <option value="5">5 o más</option>
              </select>
            </label>

            {/* DESTACADAS */}

            <label>
              <span className={labelClass}>Propiedades destacadas</span>

              <select
                value={
                  filters.featured === undefined ? "" : String(filters.featured)
                }
                onChange={(event) =>
                  onChange({
                    featured:
                      event.target.value === ""
                        ? undefined
                        : event.target.value === "true",
                  })
                }
                className={selectClass}
              >
                <option value="">Todas</option>
                <option value="true">Solo destacadas</option>
                <option value="false">No destacadas</option>
              </select>
            </label>
          </div>

          {!filters.currency && (
            <p className="mt-3 text-[11px] text-slate-500">
              Seleccioná una moneda para filtrar por precio.
            </p>
          )}

          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={onReset}
              className="flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-blue-600"
            >
              <RotateCcw size={14} />
              Restablecer filtros
            </button>
          </div>
        </div>
      )}

      {/* ORDENAMIENTO */}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3">
        <div className="text-xs text-slate-500">
          {activeFilters > 0
            ? `${activeFilters} filtros aplicados`
            : "Sin filtros adicionales"}

          {(activeFilters > 0 || search) && (
            <button
              type="button"
              onClick={onReset}
              className="ml-3 font-medium text-blue-600 hover:underline"
            >
              Limpiar todo
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500">Ordenar por:</span>

          <select
            aria-label="Ordenar propiedades"
            value={filters.sort ?? "newest"}
            onChange={(event) =>
              onChange({
                sort: event.target.value as Filters["sort"],
              })
            }
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none focus:border-blue-500"
          >
            <option value="newest">Más recientes</option>
            <option value="oldest">Más antiguas</option>

            <option value="price_asc" disabled={!filters.currency}>
              Menor precio
            </option>

            <option value="price_desc" disabled={!filters.currency}>
              Mayor precio
            </option>

            <option value="surface_desc">Mayor superficie</option>

            <option value="most_viewed">Más visitadas</option>
          </select>
        </div>
      </div>
    </section>
  );
}
