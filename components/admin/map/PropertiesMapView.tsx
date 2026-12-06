"use client";

import { useEffect, useMemo, useState } from "react";

import dynamic from "next/dynamic";

import {
  Search,
  MapPin,
  Building2,
  KeyRound,
  CalendarDays,
  Filter,
  RotateCcw,
  LoaderCircle,
  AlertCircle,
  Maximize,
  RefreshCw,
  EyeOff,
  MapPinned,
} from "lucide-react";

import { getMapProperties } from "@/services/mapService";

import type { MapProperty, MapPropertyFilters } from "@/types/map";

import type {
  PropertyType,
  PropertyOperation,
  PropertyStatus,
} from "@/types/property";

/* ========================================= */
/* IMPORTACIÓN DINÁMICA DEL MAPA             */
/* ========================================= */

const AdminPropertiesMap = dynamic(() => import("./AdminPropertiesMap"), {
  ssr: false,

  loading: () => (
    <div className="flex h-full flex-col items-center justify-center gap-3 bg-slate-50">
      <LoaderCircle size={30} className="animate-spin text-blue-600" />

      <p className="text-sm text-slate-500">Cargando mapa...</p>
    </div>
  ),
});

/* ========================================= */
/* FILTROS                                   */
/* ========================================= */

const INITIAL_FILTERS: MapPropertyFilters = {};

const selectClass =
  "h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

/* ========================================= */
/* COMPONENTE PRINCIPAL                      */
/* ========================================= */

export default function PropertiesMapView() {
  const [properties, setProperties] = useState<MapProperty[]>([]);

  const [filters, setFilters] = useState<MapPropertyFilters>(INITIAL_FILTERS);

  const [search, setSearch] = useState("");

  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);

  const [fitRequest, setFitRequest] = useState(0);

  /* ========================================= */
  /* DEBOUNCE DEL BUSCADOR                     */
  /* ========================================= */

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 350);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [search]);

  /* ========================================= */
  /* CONSULTAR PROPIEDADES                     */
  /* ========================================= */

  useEffect(() => {
    const controller = new AbortController();

    async function loadProperties() {
      try {
        setLoading(true);

        setError("");

        const response = await getMapProperties(
          {
            ...filters,

            search: debouncedSearch || undefined,
          },
          controller.signal,
        );

        if (!controller.signal.aborted) {
          setProperties(response.data);
        }
      } catch (error) {
        if (controller.signal.aborted) return;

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
    }

    void loadProperties();

    return () => {
      controller.abort();
    };
  }, [filters, debouncedSearch, refreshKey]);

  /* ========================================= */
  /* ESTADÍSTICAS                              */
  /* ========================================= */

  const stats = useMemo(
    () => ({
      total: properties.length,

      sale: properties.filter((property) => property.operation === "venta")
        .length,

      rent: properties.filter((property) => property.operation === "alquiler")
        .length,

      temporary: properties.filter(
        (property) => property.operation === "alquiler_temporario",
      ).length,

      inactive: properties.filter((property) => !property.active).length,
    }),
    [properties],
  );

  const cards = [
    {
      title: "Propiedades",

      value: stats.total,

      icon: MapPin,

      style: "bg-blue-50 text-blue-600",
    },

    {
      title: "En venta",

      value: stats.sale,

      icon: Building2,

      style: "bg-blue-50 text-blue-600",
    },

    {
      title: "En alquiler",

      value: stats.rent,

      icon: KeyRound,

      style: "bg-emerald-50 text-emerald-600",
    },

    {
      title: "Temporarias",

      value: stats.temporary,

      icon: CalendarDays,

      style: "bg-amber-50 text-amber-600",
    },

    {
      title: "Desactivadas",

      value: stats.inactive,

      icon: EyeOff,

      style: "bg-slate-100 text-slate-600",
    },
  ];

  /* ========================================= */
  /* ACTUALIZAR FILTROS                        */
  /* ========================================= */

  function updateFilter<K extends keyof MapPropertyFilters>(
    key: K,
    value: MapPropertyFilters[K],
  ) {
    setFilters((previous) => ({
      ...previous,

      [key]: value,
    }));
  }

  function resetFilters() {
    setFilters(INITIAL_FILTERS);

    setSearch("");

    setDebouncedSearch("");
  }

  const hasFilters =
    Boolean(search) ||
    Object.values(filters).some((value) => value !== undefined);

  /* ========================================= */
  /* RENDERIZADO                               */
  /* ========================================= */

  return (
    <div className="space-y-5">
      {/* ========================================= */}
      {/* ESTADÍSTICAS                              */}
      {/* ========================================= */}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${card.style}`}
              >
                <Icon size={20} />
              </div>

              <div>
                <p className="text-[11px] font-medium text-slate-500">
                  {card.title}
                </p>

                <p className="mt-0.5 text-xl font-bold text-slate-900">
                  {card.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* ========================================= */}
      {/* FILTROS                                   */}
      {/* ========================================= */}

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Filter size={17} className="text-slate-500" />

            <h2 className="text-sm font-semibold text-slate-800">
              Filtros del mapa
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-blue-600"
              >
                <RotateCcw size={14} />
                Limpiar filtros
              </button>
            )}

            <button
              type="button"
              disabled={loading}
              onClick={() => setRefreshKey((previous) => previous + 1)}
              className="flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 disabled:opacity-50"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
              Actualizar
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-6">
          {/* BUSCADOR */}

          <div className="relative sm:col-span-2">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              value={search}
              maxLength={150}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar título, dirección o localidad..."
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3 text-xs outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* OPERACIÓN */}

          <select
            aria-label="Filtrar por operación"
            value={filters.operation ?? ""}
            onChange={(event) =>
              updateFilter(
                "operation",

                (event.target.value as PropertyOperation) || undefined,
              )
            }
            className={selectClass}
          >
            <option value="">Todas las operaciones</option>

            <option value="venta">Venta</option>

            <option value="alquiler">Alquiler</option>

            <option value="alquiler_temporario">Alquiler temporario</option>
          </select>

          {/* TIPO */}

          <select
            aria-label="Filtrar por tipo"
            value={filters.type ?? ""}
            onChange={(event) =>
              updateFilter(
                "type",

                (event.target.value as PropertyType) || undefined,
              )
            }
            className={selectClass}
          >
            <option value="">Todos los tipos</option>

            <option value="casa">Casa</option>

            <option value="departamento">Departamento</option>

            <option value="ph">PH</option>

            <option value="terreno">Terreno</option>

            <option value="local">Local</option>

            <option value="oficina">Oficina</option>

            <option value="galpon">Galpón</option>

            <option value="quinta">Quinta</option>

            <option value="duplex">Dúplex</option>

            <option value="cochera">Cochera</option>

            <option value="otro">Otro</option>
          </select>

          {/* ESTADO */}

          <select
            aria-label="Filtrar por estado"
            value={filters.status ?? ""}
            onChange={(event) =>
              updateFilter(
                "status",

                (event.target.value as PropertyStatus) || undefined,
              )
            }
            className={selectClass}
          >
            <option value="">Todos los estados</option>

            <option value="disponible">Disponible</option>

            <option value="reservada">Reservada</option>

            <option value="vendida">Vendida</option>

            <option value="alquilada">Alquilada</option>
          </select>

          {/* VISIBILIDAD */}

          <select
            aria-label="Filtrar por visibilidad"
            value={filters.active === undefined ? "" : String(filters.active)}
            onChange={(event) =>
              updateFilter(
                "active",

                event.target.value === ""
                  ? undefined
                  : event.target.value === "true",
              )
            }
            className={selectClass}
          >
            <option value="">Todas las publicaciones</option>

            <option value="true">Activas</option>

            <option value="false">Desactivadas</option>
          </select>
        </div>
      </section>

      {/* ========================================= */}
      {/* MAPA                                      */}
      {/* ========================================= */}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <MapPinned size={19} />
            </div>

            <div>
              <h2 className="text-sm font-semibold text-slate-800">
                Distribución geográfica
              </h2>

              <p className="mt-0.5 text-[11px] text-slate-500">
                {properties.length} propiedades encontradas
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={loading || properties.length === 0}
            onClick={() => setFitRequest((previous) => previous + 1)}
            className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <Maximize size={15} />
            Ver todas
          </button>
        </div>

        {/* CONTENEDOR DEL MAPA */}

        <div className="relative isolate h-[500px] bg-slate-100 xl:h-[calc(100dvh-340px)] xl:min-h-[480px]">
          <AdminPropertiesMap properties={properties} fitRequest={fitRequest} />

          {/* CARGA */}

          {loading && (
            <div className="absolute left-1/2 top-4 z-[600] flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-600 shadow-md">
              <LoaderCircle size={16} className="animate-spin text-blue-600" />
              Cargando propiedades...
            </div>
          )}

          {/* ERROR */}

          {!loading && error && (
            <div className="absolute left-1/2 top-4 z-[600] flex w-[90%] max-w-md -translate-x-1/2 items-start gap-3 rounded-xl border border-red-200 bg-white p-4 shadow-lg">
              <AlertCircle size={20} className="shrink-0 text-red-600" />

              <div>
                <p className="text-sm font-semibold text-red-700">
                  Error al cargar propiedades
                </p>

                <p className="mt-1 text-xs text-slate-500">{error}</p>

                <button
                  type="button"
                  onClick={() => setRefreshKey((previous) => previous + 1)}
                  className="mt-3 text-xs font-semibold text-blue-600"
                >
                  Reintentar
                </button>
              </div>
            </div>
          )}

          {/* SIN RESULTADOS */}

          {!loading && !error && properties.length === 0 && (
            <div className="absolute left-1/2 top-4 z-[600] w-[90%] max-w-sm -translate-x-1/2 rounded-xl border border-slate-200 bg-white p-4 text-center shadow-md">
              <MapPin size={25} className="mx-auto text-slate-400" />

              <p className="mt-2 text-sm font-semibold text-slate-700">
                No se encontraron propiedades
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Probá modificando los filtros de búsqueda.
              </p>
            </div>
          )}
        </div>

        {/* ========================================= */}
        {/* REFERENCIAS                               */}
        {/* ========================================= */}

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-slate-200 px-5 py-4">
          <span className="text-xs font-semibold text-slate-600">
            Referencias:
          </span>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="h-3 w-3 rounded-full bg-blue-600" />
            Venta
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="h-3 w-3 rounded-full bg-emerald-600" />
            Alquiler
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="h-3 w-3 rounded-full bg-amber-600" />
            Alquiler temporario
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="h-3 w-3 rounded-full bg-slate-500" />
            Desactivada
          </div>
        </div>
      </section>

      {/* INFORMACIÓN */}

      <div className="flex items-start gap-2 rounded-lg border border-blue-100 bg-blue-50/50 p-3 text-xs text-blue-700">
        <MapPin size={16} className="mt-0.5 shrink-0" />

        <p>
          Este mapa muestra las ubicaciones reales de las propiedades
          registradas. Las ubicaciones públicas aproximadas se utilizarán en el
          catálogo de clientes.
        </p>
      </div>
    </div>
  );
}
