"use client";

import { useState, type FormEvent } from "react";

import {
  Search,
  SlidersHorizontal,
  RotateCcw,
  ChevronDown,
} from "lucide-react";

import {
  PROPERTY_TYPES,
  PROPERTY_OPERATIONS,
  PROPERTY_CURRENCIES,
} from "@/types/property";

import type { PublicMapFilters as Filters } from "@/types/publicMap";

import {
  PROPERTY_TYPE_LABELS,
  PROPERTY_OPERATION_LABELS,
} from "../properties/propertyUtils";

type Props = {
  initialFilters: Filters;

  onApply: (filters: Filters) => void;

  loading: boolean;
};

const inputClass =
  "h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none transition-colors focus:border-brand-secondary focus:ring-2 focus:ring-brand-secondary/10";

const labelClass = "mb-1.5 block text-[11px] font-semibold text-slate-600";

/* ========================================= */
/* COMPONENTE                                */
/* ========================================= */

export default function PublicMapFilters({
  initialFilters,
  onApply,
  loading,
}: Props) {
  const [filters, setFilters] = useState<Filters>(initialFilters);

  const [expanded, setExpanded] = useState(false);

  const [error, setError] = useState("");

  function update(values: Partial<Filters>) {
    setFilters((previous) => ({
      ...previous,
      ...values,
    }));

    setError("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (
      filters.minPrice !== undefined &&
      filters.maxPrice !== undefined &&
      filters.minPrice > filters.maxPrice
    ) {
      setError("El precio mínimo no puede superar al máximo.");

      return;
    }

    if (
      (filters.minPrice !== undefined || filters.maxPrice !== undefined) &&
      !filters.currency
    ) {
      setError("Seleccioná una moneda para filtrar por precio.");

      return;
    }

    onApply({
      ...filters,

      search: filters.search?.trim() || undefined,
    });
  }

  const activeCount = Object.values(initialFilters).filter(
    (value) => value !== undefined && value !== "",
  ).length;

  return (
    <form
      onSubmit={handleSubmit}
      className="border-b border-slate-200 bg-white px-4 py-4 lg:px-6"
    >
      {/* FILTROS PRINCIPALES */}

      <div className="mx-auto grid max-w-screen-2xl gap-3 sm:grid-cols-2 xl:grid-cols-[1.5fr_1fr_1fr_auto_auto] xl:items-end">
        {/* UBICACIÓN */}

        <label>
          <span className={labelClass}>Ubicación</span>

          <div className="relative">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              value={filters.search ?? ""}
              maxLength={150}
              onChange={(event) =>
                update({
                  search: event.target.value,
                })
              }
              placeholder="Ciudad, barrio o dirección"
              className={`${inputClass} pl-9`}
            />
          </div>
        </label>

        {/* OPERACIÓN */}

        <label>
          <span className={labelClass}>Operación</span>

          <select
            value={filters.operation ?? ""}
            onChange={(event) =>
              update({
                operation: PROPERTY_OPERATIONS.find(
                  (item) => item === event.target.value,
                ),
              })
            }
            className={inputClass}
          >
            <option value="">Todas las operaciones</option>

            {PROPERTY_OPERATIONS.map((item) => (
              <option key={item} value={item}>
                {PROPERTY_OPERATION_LABELS[item]}
              </option>
            ))}
          </select>
        </label>

        {/* TIPO */}

        <label>
          <span className={labelClass}>Tipo de propiedad</span>

          <select
            value={filters.type ?? ""}
            onChange={(event) =>
              update({
                type: PROPERTY_TYPES.find(
                  (item) => item === event.target.value,
                ),
              })
            }
            className={inputClass}
          >
            <option value="">Todos los tipos</option>

            {PROPERTY_TYPES.map((item) => (
              <option key={item} value={item}>
                {PROPERTY_TYPE_LABELS[item]}
              </option>
            ))}
          </select>
        </label>

        {/* MÁS FILTROS */}

        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
          className="flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 text-xs font-semibold text-slate-600"
        >
          <SlidersHorizontal size={16} />
          Más filtros
          {activeCount > 0 && (
            <span className="rounded-full bg-brand-primary px-1.5 py-0.5 text-[10px] text-white">
              {activeCount}
            </span>
          )}
          <ChevronDown
            size={14}
            className={`transition-transform ${expanded ? "rotate-180" : ""}`}
          />
        </button>

        {/* BUSCAR */}

        <button
          type="submit"
          disabled={loading}
          className="flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-primary px-6 text-xs font-semibold text-white disabled:opacity-60"
        >
          <Search size={16} />

          {loading ? "Buscando..." : "Buscar"}
        </button>
      </div>

      {/* FILTROS AVANZADOS */}

      {expanded && (
        <div className="mx-auto mt-4 max-w-screen-2xl border-t border-slate-100 pt-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            {/* MONEDA */}

            <label>
              <span className={labelClass}>Moneda</span>

              <select
                value={filters.currency ?? ""}
                onChange={(event) =>
                  update({
                    currency: PROPERTY_CURRENCIES.find(
                      (item) => item === event.target.value,
                    ),
                  })
                }
                className={inputClass}
              >
                <option value="">Todas</option>

                <option value="USD">Dólares (USD)</option>

                <option value="ARS">Pesos (ARS)</option>
              </select>
            </label>

            {/* PRECIO MÍNIMO */}

            <label>
              <span className={labelClass}>Precio mínimo</span>

              <input
                type="number"
                min={0}
                step="any"
                value={filters.minPrice ?? ""}
                onChange={(event) =>
                  update({
                    minPrice:
                      event.target.value === ""
                        ? undefined
                        : Number(event.target.value),
                  })
                }
                placeholder="Desde"
                className={inputClass}
              />
            </label>

            {/* PRECIO MÁXIMO */}

            <label>
              <span className={labelClass}>Precio máximo</span>

              <input
                type="number"
                min={0}
                step="any"
                value={filters.maxPrice ?? ""}
                onChange={(event) =>
                  update({
                    maxPrice:
                      event.target.value === ""
                        ? undefined
                        : Number(event.target.value),
                  })
                }
                placeholder="Hasta"
                className={inputClass}
              />
            </label>

            {/* DORMITORIOS */}

            <label>
              <span className={labelClass}>Dormitorios</span>

              <select
                value={filters.bedrooms ?? ""}
                onChange={(event) =>
                  update({
                    bedrooms:
                      event.target.value === ""
                        ? undefined
                        : Number(event.target.value),
                  })
                }
                className={inputClass}
              >
                <option value="">Cualquiera</option>

                {[1, 2, 3, 4, 5].map((value) => (
                  <option key={value} value={value}>
                    {value} o más
                  </option>
                ))}
              </select>
            </label>

            {/* BAÑOS */}

            <label>
              <span className={labelClass}>Baños</span>

              <select
                value={filters.bathrooms ?? ""}
                onChange={(event) =>
                  update({
                    bathrooms:
                      event.target.value === ""
                        ? undefined
                        : Number(event.target.value),
                  })
                }
                className={inputClass}
              >
                <option value="">Cualquiera</option>

                {[1, 2, 3, 4].map((value) => (
                  <option key={value} value={value}>
                    {value} o más
                  </option>
                ))}
              </select>
            </label>

            {/* SUPERFICIE */}

            <label>
              <span className={labelClass}>Superficie mínima</span>

              <input
                type="number"
                min={0}
                step="any"
                value={filters.minSurface ?? ""}
                onChange={(event) =>
                  update({
                    minSurface:
                      event.target.value === ""
                        ? undefined
                        : Number(event.target.value),
                  })
                }
                placeholder="m²"
                className={inputClass}
              />
            </label>
          </div>
        </div>
      )}

      {/* LIMPIAR FILTROS */}

      {activeCount > 0 && (
        <div className="mx-auto mt-3 flex max-w-screen-2xl justify-end">
          <button
            type="button"
            onClick={() => {
              setFilters({});

              setError("");

              onApply({});
            }}
            className="flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-brand-primary"
          >
            <RotateCcw size={13} />
            Limpiar filtros
          </button>
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="mx-auto mt-3 max-w-screen-2xl text-xs font-medium text-red-600"
        >
          {error}
        </p>
      )}
    </form>
  );
}
