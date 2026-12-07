"use client";

import { useState, useEffect, useRef, useCallback } from "react";

import dynamic from "next/dynamic";

import Link from "next/link";

import { useRouter, useSearchParams } from "next/navigation";

import {
  Map as MapIcon,
  List,
  MapPin,
  LocateFixed,
  LoaderCircle,
  AlertCircle,
  SearchX,
  ArrowLeft,
  RefreshCw,
} from "lucide-react";

import {
  PROPERTY_TYPES,
  PROPERTY_OPERATIONS,
  PROPERTY_CURRENCIES,
} from "@/types/property";

import type {
  PublicMapProperty,
  PublicMapFilters as Filters,
} from "@/types/publicMap";

import { usePublicSettings } from "@/context/PublicSettingsContext";

import { getPublicMapProperties } from "@/services/publicMapService";

import PublicMapFilters from "./PublicMapFilters";

import MapPropertyCard from "./MapPropertyCard";

/* ========================================= */
/* IMPORTACIÓN DINÁMICA DE LEAFLET           */
/* ========================================= */

const PublicPropertiesMap = dynamic(() => import("./PublicPropertiesMap"), {
  ssr: false,

  loading: () => (
    <div className="flex h-full items-center justify-center bg-slate-100">
      <div className="flex flex-col items-center gap-3">
        <LoaderCircle size={32} className="animate-spin text-brand-secondary" />

        <p className="text-xs text-slate-500">Inicializando mapa...</p>
      </div>
    </div>
  ),
});

/* ========================================= */
/* LEER FILTROS DE LA URL                     */
/* ========================================= */

function readFilters(query: string): Filters {
  const params = new URLSearchParams(query);

  const filters: Filters = {};

  const search = params.get("search");

  if (search?.trim()) {
    filters.search = search.trim().slice(0, 150);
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

  const numericKeys = [
    "minPrice",
    "maxPrice",
    "bedrooms",
    "bathrooms",
    "minSurface",
  ] as const;

  for (const key of numericKeys) {
    const raw = params.get(key);

    if (raw === null || raw === "") {
      continue;
    }

    const value = Number(raw);

    if (!Number.isFinite(value) || value < 0) {
      continue;
    }

    if (
      (key === "bedrooms" || key === "bathrooms") &&
      !Number.isInteger(value)
    ) {
      continue;
    }

    filters[key] = value;
  }

  return filters;
}

/* ========================================= */
/* CONSTRUIR QUERY STRING                    */
/* ========================================= */

function buildQuery(filters: Filters) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  });

  return params.toString();
}

/* ========================================= */
/* COMPONENTE PRINCIPAL                      */
/* ========================================= */

export default function PublicMapView() {
  const router = useRouter();

  const searchParams = useSearchParams();

  const { location } = usePublicSettings();

  const filters = readFilters(searchParams.toString());

  const query = buildQuery(filters);

  const [properties, setProperties] = useState<PublicMapProperty[]>([]);

  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [truncated, setTruncated] = useState(false);

  const [refreshKey, setRefreshKey] = useState(0);

  const [fitRequest, setFitRequest] = useState(0);

  const [mobileView, setMobileView] = useState<"map" | "list">("map");

  const [desktop, setDesktop] = useState(false);

  const cardsRef = useRef(new Map<string, HTMLDivElement>());

  const mapVisible = desktop || mobileView === "map";

  /* ========================================= */
  /* DETECTAR TAMAÑO DE PANTALLA               */
  /* ========================================= */

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");

    function update() {
      setDesktop(media.matches);
    }

    update();

    media.addEventListener("change", update);

    return () => {
      media.removeEventListener("change", update);
    };
  }, []);

  /* ========================================= */
  /* CARGAR PROPIEDADES                        */
  /* ========================================= */

  useEffect(() => {
    const controller = new AbortController();

    const timeout = window.setTimeout(async () => {
      setLoading(true);

      setError("");

      setSelectedId(null);

      try {
        const result = await getPublicMapProperties(
          readFilters(query),
          controller.signal,
        );

        if (controller.signal.aborted) {
          return;
        }

        setProperties(result.data);

        setTruncated(result.truncated);
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        setProperties([]);

        setTruncated(false);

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
  }, [query, refreshKey]);

  /* ========================================= */
  /* APLICAR FILTROS                           */
  /* ========================================= */

  function applyFilters(values: Filters) {
    const nextQuery = buildQuery(values);

    if (nextQuery === query) {
      setRefreshKey((previous) => previous + 1);

      return;
    }

    router.push(nextQuery ? `/mapa?${nextQuery}` : "/mapa", {
      scroll: false,
    });
  }

  /* ========================================= */
  /* SELECCIONAR DESDE EL MAPA                 */
  /* ========================================= */

  const handleMapSelect = useCallback((id: string | null) => {
    setSelectedId(id);

    if (!id) {
      return;
    }

    const card = cardsRef.current.get(id);

    card?.scrollIntoView({
      behavior: "smooth",

      block: "nearest",
    });
  }, []);

  /* ========================================= */
  /* SELECCIONAR DESDE EL LISTADO              */
  /* ========================================= */

  function handleCardSelect(id: string) {
    setSelectedId(id);

    setMobileView("map");
  }

  /* ========================================= */
  /* CENTRAR TODAS LAS PROPIEDADES            */
  /* ========================================= */

  function fitAllProperties() {
    setSelectedId(null);

    setFitRequest((previous) => previous + 1);
  }

  /* ========================================= */
  /* RENDER                                    */
  /* ========================================= */

  return (
    <section className="relative isolate w-full min-w-0 overflow-hidden bg-slate-50 mb-5">
      {/* ENCABEZADO */}

      <div className="border-b border-slate-200 bg-white px-4 py-5 lg:px-6">
        <div className="mx-auto flex max-w-screen-2xl flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href={`/propiedades${query ? `?${query}` : ""}`}
              className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-brand-secondary"
            >
              <ArrowLeft size={14} />
              Volver al catálogo
            </Link>

            <h1 className="flex items-center gap-3 text-2xl font-bold tracking-tight text-brand-primary">
              <MapIcon size={26} strokeWidth={1.7} />
              Mapa de propiedades
            </h1>

            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              Explorá las propiedades disponibles por ubicación.
            </p>
          </div>

          <Link
            href={`/propiedades${query ? `?${query}` : ""}`}
            className="hidden items-center gap-2 rounded-lg border border-slate-200 px-4 py-3 text-xs font-semibold text-brand-primary sm:flex"
          >
            <List size={16} />
            Ver catálogo completo
          </Link>
        </div>
      </div>

      {/* FILTROS */}

      <PublicMapFilters
        key={query}
        initialFilters={filters}
        onApply={applyFilters}
        loading={loading}
      />

      {/* SELECTOR MOBILE */}

      <div className="flex items-center gap-2 border-b border-slate-200 bg-white p-3 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileView("map")}
          aria-pressed={mobileView === "map"}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-3 text-xs font-semibold ${
            mobileView === "map"
              ? "bg-brand-primary text-white"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          <MapIcon size={16} />
          Mapa
        </button>

        <button
          type="button"
          onClick={() => setMobileView("list")}
          aria-pressed={mobileView === "list"}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-3 text-xs font-semibold ${
            mobileView === "list"
              ? "bg-brand-primary text-white"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          <List size={16} />
          Listado ({properties.length})
        </button>
      </div>

      {/* CONTENIDO PRINCIPAL */}

      <div
        className="
    relative isolate grid w-full min-w-0
    overflow-hidden
    lg:h-[max(550px,calc(100dvh-230px))]
    lg:grid-rows-[minmax(0,1fr)]
    lg:grid-cols-[370px_minmax(0,1fr)]
    xl:grid-cols-[420px_minmax(0,1fr)]
  "
      >
        {/* LISTADO LATERAL */}

        <aside
          className={`
    min-h-0 min-w-0 flex-col
    border-slate-200 bg-slate-50
    lg:h-full lg:overflow-hidden lg:border-r
    ${mobileView === "list" ? "flex" : "hidden"}
    lg:flex
  `}
        >
          {/* ENCABEZADO DEL LISTADO */}

          <div className="shrink-0 border-b border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-brand-primary">
                  {loading
                    ? "Buscando propiedades..."
                    : `${properties.length} ${
                        properties.length === 1
                          ? "propiedad encontrada"
                          : "propiedades encontradas"
                      }`}
                </h2>

                <p className="mt-1 text-[11px] text-slate-500">
                  Seleccioná una propiedad para ubicarla.
                </p>
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={() => setRefreshKey((previous) => previous + 1)}
                aria-label="Actualizar propiedades"
                className="rounded-lg border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-50 disabled:opacity-50"
              >
                <RefreshCw
                  size={16}
                  className={loading ? "animate-spin" : ""}
                />
              </button>
            </div>

            {truncated && (
              <p className="mt-3 rounded-lg bg-amber-50 p-2 text-xs text-amber-700">
                Hay más propiedades disponibles. Aplicá filtros para reducir los
                resultados.
              </p>
            )}
          </div>

          {/* RESULTADOS */}

          <div
            className="
    min-h-0 min-w-0 flex-1
    space-y-3 overflow-x-hidden p-3
    lg:overflow-y-auto lg:overscroll-contain
  "
          >
            {loading ? (
              <div className="flex min-h-64 flex-col items-center justify-center gap-3">
                <LoaderCircle
                  size={30}
                  className="animate-spin text-brand-secondary"
                />

                <p className="text-xs text-slate-500">
                  Cargando propiedades...
                </p>
              </div>
            ) : error ? (
              <div className="rounded-xl border border-red-100 bg-white p-6 text-center">
                <AlertCircle size={30} className="mx-auto text-red-500" />

                <p className="mt-3 text-xs text-slate-600">{error}</p>

                <button
                  type="button"
                  onClick={() => setRefreshKey((previous) => previous + 1)}
                  className="mt-4 rounded-lg bg-brand-primary px-4 py-2.5 text-xs font-semibold text-white"
                >
                  Reintentar
                </button>
              </div>
            ) : properties.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-white px-5 py-12 text-center">
                <SearchX size={35} className="mx-auto text-slate-300" />

                <h3 className="mt-4 text-sm font-semibold text-slate-700">
                  No encontramos propiedades
                </h3>

                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  Probá modificando los filtros de búsqueda.
                </p>

                <button
                  type="button"
                  onClick={() => applyFilters({})}
                  className="mt-5 text-xs font-semibold text-brand-secondary"
                >
                  Limpiar filtros
                </button>
              </div>
            ) : (
              properties.map((property) => (
                <div
                  key={property._id}
                  ref={(element) => {
                    if (element) {
                      cardsRef.current.set(property._id, element);
                    } else {
                      cardsRef.current.delete(property._id);
                    }
                  }}
                >
                  <MapPropertyCard
                    property={property}
                    selected={selectedId === property._id}
                    onSelect={handleCardSelect}
                  />
                </div>
              ))
            )}
          </div>
        </aside>

        {/* MAPA */}

        <div
          className={`
    relative isolate z-0
    h-[65dvh] min-h-[380px] w-full min-w-0
    overflow-hidden bg-slate-100
    ${mobileView === "map" ? "block" : "hidden"}
    lg:block lg:h-full lg:min-h-0
  `}
        >
          <PublicPropertiesMap
            properties={properties}
            selectedId={selectedId}
            onSelect={handleMapSelect}
            center={location.mapCenter}
            zoom={location.mapZoom}
            fitRequest={fitRequest}
            visible={mapVisible}
          />

          {/* CENTRAR MAPA */}

          <button
            type="button"
            onClick={fitAllProperties}
            className="absolute right-3 top-3 z-[500] flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 shadow-md hover:bg-slate-50"
          >
            <LocateFixed size={17} />

            <span className="hidden sm:inline">Ver todas</span>
          </button>

          {/* LEYENDA */}

          <div className="absolute bottom-7 left-3 z-[500] rounded-xl border border-slate-200 bg-white/95 p-3 shadow-md backdrop-blur-sm">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-slate-500">
              Referencias
            </p>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[11px] text-slate-600">
                <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
                Venta
              </div>

              <div className="flex items-center gap-2 text-[11px] text-slate-600">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
                Alquiler
              </div>

              <div className="flex items-center gap-2 text-[11px] text-slate-600">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-600" />
                Temporario
              </div>
            </div>
          </div>

          {/* CONTADOR */}

          <div className="absolute bottom-7 right-3 z-[500] flex items-center gap-2 rounded-lg bg-white px-3 py-2.5 text-xs font-semibold text-brand-primary shadow-md">
            <MapPin size={15} />

            {properties.length}

            <span className="hidden sm:inline">propiedades</span>
          </div>

          {/* CARGANDO */}

          {loading && (
            <div className="absolute inset-0 z-[600] flex items-center justify-center bg-white/45 backdrop-blur-[1px]">
              <div className="flex items-center gap-3 rounded-xl bg-white px-5 py-4 shadow-lg">
                <LoaderCircle
                  size={23}
                  className="animate-spin text-brand-secondary"
                />

                <span className="text-xs font-medium text-slate-600">
                  Buscando propiedades...
                </span>
              </div>
            </div>
          )}

          {/* ERROR */}

          {!loading && error && (
            <div className="absolute left-1/2 top-16 z-[600] w-[85%] max-w-sm -translate-x-1/2 rounded-xl border border-red-200 bg-white p-4 text-center shadow-lg">
              <AlertCircle size={24} className="mx-auto text-red-500" />

              <p className="mt-2 text-xs text-slate-600">{error}</p>

              <button
                type="button"
                onClick={() => setRefreshKey((previous) => previous + 1)}
                className="mt-3 text-xs font-semibold text-brand-secondary"
              >
                Reintentar
              </button>
            </div>
          )}

          {/* SIN RESULTADOS */}

          {!loading && !error && properties.length === 0 && (
            <div className="absolute left-1/2 top-16 z-[500] w-[85%] max-w-sm -translate-x-1/2 rounded-xl border border-slate-200 bg-white p-4 text-center shadow-lg">
              <p className="text-sm font-semibold text-slate-700">
                No hay propiedades para estos filtros
              </p>

              <button
                type="button"
                onClick={() => applyFilters({})}
                className="mt-3 text-xs font-semibold text-brand-secondary"
              >
                Limpiar filtros
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
