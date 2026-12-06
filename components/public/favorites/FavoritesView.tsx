"use client";

import { useEffect, useState } from "react";

import Link from "next/link";

import {
  Heart,
  Trash2,
  ArrowRight,
  RefreshCw,
  AlertCircle,
  Search,
  House,
} from "lucide-react";

import { toast } from "sonner";

import { useFavorites } from "@/context/FavoritesContext";

import { getFavoriteProperties } from "@/services/favoritesService";

import type { PublicProperty } from "@/types/publicProperty";

import PropertyGrid from "@/components/public/properties/PropertyGrid";

/* ========================================= */
/* COMPONENTE                                */
/* ========================================= */

export default function FavoritesView() {
  const {
    favorites,

    favoritesCount,

    removeFavorite,

    clearFavorites,
  } = useFavorites();

  const [properties, setProperties] = useState<PublicProperty[]>([]);

  const [unavailableIds, setUnavailableIds] = useState<string[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);

  const [showConfirmation, setShowConfirmation] = useState(false);

  /* ========================================= */
  /* OBTENER PROPIEDADES                       */
  /* ========================================= */

  useEffect(() => {
    const controller = new AbortController();

    const timer = window.setTimeout(async () => {
      setLoading(true);

      setError("");

      try {
        const result = await getFavoriteProperties(
          favorites,
          controller.signal,
        );

        if (controller.signal.aborted) {
          return;
        }

        setProperties(result.data);

        setUnavailableIds(result.unavailableIds);
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        setError(
          error instanceof Error
            ? error.message
            : "No se pudieron cargar tus favoritos.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 0);

    return () => {
      window.clearTimeout(timer);

      controller.abort();
    };
  }, [favorites, refreshKey]);

  /* ========================================= */
  /* PROPIEDADES VISIBLES                      */
  /* ========================================= */

  const visibleProperties = properties.filter((property) =>
    favorites.includes(property._id),
  );

  const unavailableCount = unavailableIds.filter((id) =>
    favorites.includes(id),
  ).length;

  /* ========================================= */
  /* ELIMINAR FAVORITOS                        */
  /* ========================================= */

  function handleClearFavorites() {
    try {
      clearFavorites();

      setShowConfirmation(false);

      toast.success("Se eliminaron todos tus favoritos.");
    } catch {
      toast.error("No se pudieron eliminar los favoritos.");
    }
  }

  function handleRemoveUnavailable() {
    try {
      unavailableIds.forEach((id) => {
        removeFavorite(id);
      });

      toast.success("Se eliminaron las propiedades no disponibles.");
    } catch {
      toast.error("No se pudieron actualizar los favoritos.");
    }
  }

  /* ========================================= */
  /* RENDER                                    */
  /* ========================================= */

  return (
    <div className="min-h-[65vh] bg-slate-50">
      {/* ENCABEZADO */}

      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-10 sm:px-6 lg:py-14">
          <div className="mb-5 flex items-center gap-2 text-sm text-slate-500">
            <Link
              href="/"
              className="transition-colors hover:text-brand-primary"
            >
              Inicio
            </Link>

            <span>/</span>

            <span className="font-medium text-slate-800">Favoritos</span>
          </div>

          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                <Heart className="h-7 w-7" />
              </div>

              <div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                  Mis favoritos
                </h1>

                <p className="mt-2 text-sm text-slate-500 sm:text-base">
                  Guardá las propiedades que más te interesan.
                </p>
              </div>
            </div>

            {favoritesCount > 0 && (
              <button
                type="button"
                onClick={() => setShowConfirmation(true)}
                className="
                  inline-flex items-center justify-center
                  gap-2 self-start rounded-xl border
                  border-rose-200 bg-white px-4 py-3
                  text-sm font-medium text-rose-600
                  transition-colors hover:bg-rose-50
                  sm:self-auto
                "
              >
                <Trash2 className="h-4 w-4" />
                Vaciar favoritos
              </button>
            )}
          </div>
        </div>
      </section>

      {/* CONTENIDO */}

      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-6">
        {/* LOADING */}

        {loading && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({
              length: Math.max(1, Math.min(favoritesCount, 6)),
            }).map((_, index) => (
              <div
                key={index}
                className="
                  animate-pulse overflow-hidden
                  rounded-2xl border border-slate-200
                  bg-white
                "
              >
                <div className="h-56 bg-slate-200" />

                <div className="space-y-4 p-5">
                  <div className="h-6 w-32 rounded bg-slate-200" />

                  <div className="h-5 w-3/4 rounded bg-slate-100" />

                  <div className="h-4 w-1/2 rounded bg-slate-100" />

                  <div className="h-10 rounded-lg bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ERROR */}

        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-white p-10 text-center">
            <AlertCircle className="mx-auto h-12 w-12 text-red-500" />

            <h2 className="mt-4 text-xl font-semibold text-slate-900">
              No pudimos cargar tus favoritos
            </h2>

            <p className="mt-2 text-slate-500">{error}</p>

            <button
              type="button"
              onClick={() => setRefreshKey((previous) => previous + 1)}
              className="
                mx-auto mt-6 inline-flex items-center
                gap-2 rounded-xl bg-brand-primary
                px-5 py-3 text-sm font-semibold text-white
              "
            >
              <RefreshCw className="h-4 w-4" />
              Reintentar
            </button>
          </div>
        )}

        {/* SIN FAVORITOS */}

        {!loading && !error && favoritesCount === 0 && (
          <div className="rounded-3xl border border-slate-200 bg-white px-6 py-16 text-center sm:py-24">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-rose-50">
              <Heart className="h-12 w-12 text-rose-400" />
            </div>

            <h2 className="mt-7 text-2xl font-bold text-slate-900">
              Todavía no tenés favoritos
            </h2>

            <p className="mx-auto mt-3 max-w-md leading-relaxed text-slate-500">
              Explorá nuestras propiedades y presioná el corazón para guardar
              aquellas que más te gusten.
            </p>

            <Link
              href="/propiedades"
              className="
                  mt-8 inline-flex items-center gap-3
                  rounded-xl bg-brand-primary px-6 py-3.5
                  font-semibold text-white
                  transition-opacity hover:opacity-90
                "
            >
              <Search className="h-5 w-5" />
              Explorar propiedades
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        {/* PROPIEDADES GUARDADAS */}

        {!loading && !error && favoritesCount > 0 && (
          <div className="space-y-7">
            {/* NO DISPONIBLES */}

            {unavailableCount > 0 && (
              <div className="flex flex-col gap-4 rounded-xl border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />

                  <div>
                    <p className="font-semibold text-amber-900">
                      Algunas propiedades ya no están disponibles
                    </p>

                    <p className="mt-1 text-sm text-amber-700">
                      {unavailableCount} de tus propiedades guardadas fueron
                      retiradas o ya no se encuentran publicadas.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleRemoveUnavailable}
                  className="
                      shrink-0 rounded-lg border
                      border-amber-300 bg-white px-4 py-2.5
                      text-sm font-semibold text-amber-800
                      hover:bg-amber-100
                    "
                >
                  Eliminar no disponibles
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-slate-600">
                <strong className="text-slate-900">
                  {visibleProperties.length}
                </strong>{" "}
                {visibleProperties.length === 1
                  ? "propiedad disponible"
                  : "propiedades disponibles"}
              </p>

              <Link
                href="/propiedades"
                className="
                    inline-flex items-center gap-2
                    text-sm font-semibold
                    text-brand-primary hover:underline
                  "
              >
                Seguir explorando
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {visibleProperties.length > 0 ? (
              <PropertyGrid properties={visibleProperties} />
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
                <House className="mx-auto h-12 w-12 text-slate-300" />

                <h2 className="mt-4 text-lg font-semibold text-slate-900">
                  No hay propiedades disponibles
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Podés seguir explorando nuestro catálogo.
                </p>
              </div>
            )}
          </div>
        )}
      </section>

      {/* CONFIRMACIÓN */}

      {showConfirmation && (
        <div
          className="
            fixed inset-0 z-[120] flex items-center
            justify-center bg-slate-950/50
            p-5 backdrop-blur-sm
          "
          onClick={() => setShowConfirmation(false)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="clear-favorites-title"
            className="
              w-full max-w-md rounded-2xl
              bg-white p-6 shadow-2xl
            "
            onClick={(event) => event.stopPropagation()}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                setShowConfirmation(false);
              }
            }}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <Trash2 className="h-6 w-6" />
            </div>

            <h2
              id="clear-favorites-title"
              className="mt-5 text-xl font-bold text-slate-900"
            >
              ¿Vaciar favoritos?
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-slate-500">
              Se eliminarán todas las propiedades que guardaste en este
              navegador. Esta acción no elimina las propiedades de la
              inmobiliaria.
            </p>

            <div className="mt-7 flex justify-end gap-3">
              <button
                type="button"
                autoFocus
                onClick={() => setShowConfirmation(false)}
                className="
                  rounded-xl border border-slate-200
                  px-4 py-3 text-sm font-semibold
                  text-slate-600 hover:bg-slate-50
                "
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={handleClearFavorites}
                className="
                  rounded-xl bg-rose-600 px-4 py-3
                  text-sm font-semibold text-white
                  hover:bg-rose-700
                "
              >
                Eliminar todos
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
