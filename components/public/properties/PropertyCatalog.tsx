"use client";

import { useEffect, useState, type FormEvent } from "react";

import Link from "next/link";

import { useRouter, useSearchParams } from "next/navigation";

import {
  Search,
  MapPin,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  AlertCircle,
  RotateCcw,
} from "lucide-react";

import {
  PROPERTY_TYPES,
  PROPERTY_OPERATIONS,
  PROPERTY_CURRENCIES,
} from "@/types/property";

import type {
  PublicProperty,
  PublicPropertyFilters,
} from "@/types/publicProperty";

import type { Pagination } from "@/types/property";

import { getPublicProperties } from "@/services/publicPropertyService";

import {
  PROPERTY_TYPE_LABELS,
  PROPERTY_OPERATION_LABELS,
} from "./propertyUtils";

import PropertyGrid from "./PropertyGrid";

/* ========================================= */
/* FILTROS                                   */
/* ========================================= */

const SORT_OPTIONS = [
  {
    value: "newest",
    label: "Más recientes",
  },
  {
    value: "oldest",
    label: "Más antiguas",
  },
  {
    value: "price_asc",
    label: "Menor precio",
  },
  {
    value: "price_desc",
    label: "Mayor precio",
  },
  {
    value: "surface_desc",
    label: "Mayor superficie",
  },
] as const;

const inputClass =
  "h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-brand-secondary focus:ring-2 focus:ring-brand-secondary/10";

const labelClass = "mb-2 block text-xs font-semibold text-slate-600";

const INITIAL_PAGINATION: Pagination = {
  page: 1,
  limit: 12,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
};

/* ========================================= */
/* LEER PARÁMETROS                           */
/* ========================================= */

function readFilters(params: URLSearchParams): PublicPropertyFilters {
  const filters: PublicPropertyFilters = {
    page: 1,
    limit: 12,
    sort: "newest",
  };

  const search = params.get("search");

  if (search) {
    filters.search = search.slice(0, 150);
  }

  const type = PROPERTY_TYPES.find((item) => item === params.get("type"));

  if (type) {
    filters.type = type;
  }

  const operation = PROPERTY_OPERATIONS.find(
    (item) => item === params.get("operation"),
  );

  if (operation) {
    filters.operation = operation;
  }

  const currency = PROPERTY_CURRENCIES.find(
    (item) => item === params.get("currency"),
  );

  if (currency) {
    filters.currency = currency;
  }

  const sort = SORT_OPTIONS.find((item) => item.value === params.get("sort"));

  if (sort) {
    filters.sort = sort.value;
  }

  for (const key of ["minPrice", "maxPrice"] as const) {
    const raw = params.get(key);

    if (raw !== null && raw !== "") {
      const value = Number(raw);

      if (Number.isFinite(value) && value >= 0) {
        filters[key] = value;
      }
    }
  }

  const page = Number(params.get("page"));

  if (Number.isInteger(page) && page >= 1 && page <= 10000) {
    filters.page = page;
  }

  return filters;
}

/* ========================================= */
/* CONSTRUIR URL                             */
/* ========================================= */

function buildCatalogUrl(filters: PublicPropertyFilters) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (
      value !== undefined &&
      value !== null &&
      value !== "" &&
      key !== "limit"
    ) {
      if (key === "page" && value === 1) {
        return;
      }

      params.set(key, String(value));
    }
  });

  const query = params.toString();

  return query ? `/propiedades?${query}` : "/propiedades";
}

/* ========================================= */
/* FORMULARIO DE FILTROS                     */
/* ========================================= */

function CatalogFilters({
  initialFilters,
  onApply,
}: {
  initialFilters: PublicPropertyFilters;

  onApply: (filters: PublicPropertyFilters) => void;
}) {
  const [filters, setFilters] = useState(initialFilters);

  const [error, setError] = useState("");

  const [showFilters, setShowFilters] = useState(false);

  function updateFilters(values: Partial<PublicPropertyFilters>) {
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
      page: 1,
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-semibold text-brand-primary">
          <SlidersHorizontal size={19} />
          Filtros de búsqueda
        </h2>

        <button
          type="button"
          onClick={() => setShowFilters(!showFilters)}
          aria-expanded={showFilters}
          className="text-xs font-semibold text-brand-secondary lg:hidden"
        >
          {showFilters ? "Ocultar" : "Mostrar"}
        </button>
      </div>

      <div
        className={`mt-5 space-y-5 ${
          showFilters ? "block" : "hidden lg:block"
        }`}
      >
        {/* BÚSQUEDA */}

        <label className="block">
          <span className={labelClass}>Ubicación o palabra clave</span>

          <input
            type="search"
            value={filters.search ?? ""}
            maxLength={150}
            onChange={(event) =>
              updateFilters({
                search: event.target.value,
              })
            }
            placeholder="Ciudad, barrio..."
            className={inputClass}
          />
        </label>

        {/* OPERACIÓN */}

        <label className="block">
          <span className={labelClass}>Operación</span>

          <select
            value={filters.operation ?? ""}
            onChange={(event) =>
              updateFilters({
                operation: PROPERTY_OPERATIONS.find(
                  (item) => item === event.target.value,
                ),
              })
            }
            className={inputClass}
          >
            <option value="">Todas las operaciones</option>

            {PROPERTY_OPERATIONS.map((operation) => (
              <option key={operation} value={operation}>
                {PROPERTY_OPERATION_LABELS[operation]}
              </option>
            ))}
          </select>
        </label>

        {/* TIPO */}

        <label className="block">
          <span className={labelClass}>Tipo de propiedad</span>

          <select
            value={filters.type ?? ""}
            onChange={(event) =>
              updateFilters({
                type: PROPERTY_TYPES.find(
                  (item) => item === event.target.value,
                ),
              })
            }
            className={inputClass}
          >
            <option value="">Todos los tipos</option>

            {PROPERTY_TYPES.map((type) => (
              <option key={type} value={type}>
                {PROPERTY_TYPE_LABELS[type]}
              </option>
            ))}
          </select>
        </label>

        {/* MONEDA */}

        <label className="block">
          <span className={labelClass}>Moneda</span>

          <select
            value={filters.currency ?? ""}
            onChange={(event) =>
              updateFilters({
                currency: PROPERTY_CURRENCIES.find(
                  (item) => item === event.target.value,
                ),
              })
            }
            className={inputClass}
          >
            <option value="">Todas las monedas</option>

            <option value="USD">Dólares (USD)</option>

            <option value="ARS">Pesos (ARS)</option>
          </select>
        </label>

        {/* PRECIOS */}

        <div className="grid grid-cols-2 gap-3">
          <label>
            <span className={labelClass}>Precio desde</span>

            <input
              type="number"
              min={0}
              step="any"
              value={filters.minPrice ?? ""}
              onChange={(event) =>
                updateFilters({
                  minPrice:
                    event.target.value === ""
                      ? undefined
                      : Number(event.target.value),
                })
              }
              placeholder="Mínimo"
              className={inputClass}
            />
          </label>

          <label>
            <span className={labelClass}>Precio hasta</span>

            <input
              type="number"
              min={0}
              step="any"
              value={filters.maxPrice ?? ""}
              onChange={(event) =>
                updateFilters({
                  maxPrice:
                    event.target.value === ""
                      ? undefined
                      : Number(event.target.value),
                })
              }
              placeholder="Máximo"
              className={inputClass}
            />
          </label>
        </div>

        {error && (
          <p role="alert" className="text-xs text-red-600">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-primary px-4 py-3 text-sm font-semibold text-white"
        >
          <Search size={17} />
          Aplicar filtros
        </button>

        <button
          type="button"
          onClick={() => {
            setFilters({
              page: 1,
              limit: 12,
              sort: "newest",
            });

            setError("");

            onApply({
              page: 1,
              limit: 12,
              sort: "newest",
            });
          }}
          className="flex w-full items-center justify-center gap-2 text-xs font-medium text-slate-500 hover:text-brand-primary"
        >
          <RotateCcw size={14} />
          Limpiar filtros
        </button>
      </div>
    </form>
  );
}

/* ========================================= */
/* CATÁLOGO                                  */
/* ========================================= */

export default function PropertyCatalog() {
  const router = useRouter();

  const searchParams = useSearchParams();

  const query = searchParams.toString();

  const filters = readFilters(new URLSearchParams(query));

  const [properties, setProperties] = useState<PublicProperty[]>([]);

  const [pagination, setPagination] = useState<Pagination>(INITIAL_PAGINATION);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);

  /* ========================================= */
  /* CARGAR PROPIEDADES                        */
  /* ========================================= */

  useEffect(() => {
    const controller = new AbortController();

    const timeout = window.setTimeout(async () => {
      setLoading(true);
      setError("");

      try {
        const currentFilters = readFilters(new URLSearchParams(query));

        const result = await getPublicProperties(
          currentFilters,
          controller.signal,
        );

        if (controller.signal.aborted) {
          return;
        }

        const lastPage = Math.max(1, result.pagination.totalPages);

        if ((currentFilters.page ?? 1) > lastPage) {
          router.replace(
            buildCatalogUrl({
              ...currentFilters,
              page: lastPage,
            }),
            { scroll: false },
          );

          return;
        }

        setProperties(result.data);

        setPagination(result.pagination);
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        setError(
          error instanceof Error
            ? error.message
            : "No se pudieron cargar las propiedades",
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
  }, [query, refreshKey, router]);

  /* ========================================= */
  /* NAVEGACIÓN                                */
  /* ========================================= */

  function applyFilters(values: PublicPropertyFilters) {
    router.push(buildCatalogUrl(values), { scroll: false });
  }

  /* ========================================= */
  /* RENDER                                    */
  /* ========================================= */

  return (
    <>
      {/* ENCABEZADO */}

      <section className="bg-brand-primary py-12 text-white lg:py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 xl:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-accent">
            Encontrá tu próximo hogar
          </p>

          <h1 className="mt-3 text-3xl font-bold sm:text-5xl">
            Nuestras propiedades
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/70 sm:text-base">
            Explorá las propiedades disponibles y encontrá la que mejor se
            adapte a tus necesidades.
          </p>
        </div>
      </section>

      {/* CATÁLOGO */}

      <section className="min-h-[65vh] bg-slate-50 py-10 lg:py-14">
        <div className="mx-auto grid max-w-7xl items-start gap-7 px-5 sm:px-6 lg:grid-cols-[260px_minmax(0,1fr)] xl:px-8">
          {/* FILTROS */}

          <aside className="lg:sticky lg:top-28">
            <CatalogFilters
              key={query}
              initialFilters={filters}
              onApply={applyFilters}
            />
          </aside>

          {/* RESULTADOS */}

          <div className="min-w-0">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-brand-primary">
                  {loading
                    ? "Buscando propiedades..."
                    : error
                      ? "Propiedades"
                      : `${pagination.total} ${
                          pagination.total === 1
                            ? "propiedad encontrada"
                            : "propiedades encontradas"
                        }`}
                </h2>

                {filters.search && (
                  <p className="mt-1 text-xs text-slate-500">
                    Resultados para: {filters.search}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href={`/mapa${query ? `?${query}` : ""}`}
                  className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-brand-primary"
                >
                  <MapPin size={16} />
                  Ver mapa
                </Link>

                <select
                  aria-label="Ordenar propiedades"
                  value={filters.sort ?? "newest"}
                  onChange={(event) =>
                    applyFilters({
                      ...filters,

                      sort: SORT_OPTIONS.find(
                        (item) => item.value === event.target.value,
                      )?.value,

                      page: 1,
                    })
                  }
                  className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-600 outline-none"
                >
                  {SORT_OPTIONS.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* CARGANDO */}

            {loading ? (
              <div className="flex min-h-80 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white">
                <LoaderCircle
                  size={32}
                  className="animate-spin text-brand-secondary"
                />

                <p className="mt-4 text-sm text-slate-500">
                  Cargando propiedades...
                </p>
              </div>
            ) : error ? (
              <div className="rounded-2xl border border-red-100 bg-white p-10 text-center">
                <AlertCircle size={35} className="mx-auto text-red-500" />

                <p className="mt-4 text-sm text-slate-600">{error}</p>

                <button
                  type="button"
                  onClick={() => setRefreshKey((previous) => previous + 1)}
                  className="mt-5 rounded-lg bg-brand-primary px-5 py-3 text-sm font-semibold text-white"
                >
                  Reintentar
                </button>
              </div>
            ) : (
              <>
                <PropertyGrid properties={properties} />

                {/* PAGINACIÓN */}

                {pagination.totalPages > 1 && (
                  <div className="mt-10 flex items-center justify-center gap-4">
                    <button
                      type="button"
                      disabled={!pagination.hasPreviousPage}
                      onClick={() =>
                        applyFilters({
                          ...filters,
                          page: pagination.page - 1,
                        })
                      }
                      className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-brand-primary disabled:cursor-not-allowed disabled:opacity-40"
                      aria-label="Página anterior"
                    >
                      <ChevronLeft size={20} />
                    </button>

                    <span className="text-sm text-slate-600">
                      Página {pagination.page} de {pagination.totalPages}
                    </span>

                    <button
                      type="button"
                      disabled={!pagination.hasNextPage}
                      onClick={() =>
                        applyFilters({
                          ...filters,
                          page: pagination.page + 1,
                        })
                      }
                      className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-brand-primary disabled:cursor-not-allowed disabled:opacity-40"
                      aria-label="Página siguiente"
                    >
                      <ChevronRight size={20} />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
