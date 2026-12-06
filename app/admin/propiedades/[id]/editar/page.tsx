"use client";

import { useEffect, useState } from "react";

import { useParams } from "next/navigation";

import Link from "next/link";

import {
  ArrowLeft,
  PencilLine,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import PropertyForm from "@/components/admin/properties/PropertyForm";

import { getPropertyById } from "@/services/propertyService";

import type { Property } from "@/types/property";

export default function EditPropertyPage() {
  const params = useParams<{ id: string }>();

  const id = params.id;

  const [property, setProperty] = useState<Property | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [retry, setRetry] = useState(0);

  /* ========================================= */
  /* OBTENER PROPIEDAD                         */
  /* ========================================= */

  useEffect(() => {
    if (!id) return;

    const controller = new AbortController();

    async function loadProperty() {
      try {
        setLoading(true);

        setError("");

        setProperty(null);

        const result = await getPropertyById(id, controller.signal);

        if (!controller.signal.aborted) {
          setProperty(result);
        }
      } catch (error) {
        if (controller.signal.aborted) return;

        setError(
          error instanceof Error
            ? error.message
            : "No se pudo obtener la propiedad",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadProperty();

    return () => {
      controller.abort();
    };
  }, [id, retry]);

  /* ========================================= */
  /* RENDERIZADO                               */
  /* ========================================= */

  return (
    <div className="space-y-6">
      {/* ========================================= */}
      {/* ENCABEZADO                                */}
      {/* ========================================= */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-blue-600">
            <PencilLine size={24} />
          </div>

          <div>
            <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
              Editar propiedad
            </h1>

            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              Modificá la información y actualizá la publicación de la
              propiedad.
            </p>
          </div>
        </div>

        <Link
          href="/admin/propiedades"
          className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50"
        >
          <ArrowLeft size={16} />
          Volver a propiedades
        </Link>
      </div>

      {/* ========================================= */}
      {/* ESTADO DE CARGA                           */}
      {/* ========================================= */}

      {loading && (
        <div className="flex min-h-[350px] flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-blue-50">
            <LoaderCircle size={28} className="animate-spin text-blue-600" />
          </div>

          <h2 className="mt-4 text-sm font-semibold text-slate-800">
            Cargando propiedad
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Estamos obteniendo la información registrada.
          </p>
        </div>
      )}

      {/* ========================================= */}
      {/* ESTADO DE ERROR                           */}
      {/* ========================================= */}

      {!loading && (error || !property) && (
        <div className="flex min-h-[350px] flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <AlertCircle size={28} />
          </div>

          <h2 className="mt-4 text-base font-semibold text-slate-900">
            No se pudo cargar la propiedad
          </h2>

          <p className="mt-2 max-w-md text-sm text-slate-500">
            {error || "La propiedad no fue encontrada."}
          </p>

          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setRetry((previous) => previous + 1)}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
            >
              <RefreshCw size={15} />
              Reintentar
            </button>

            <Link
              href="/admin/propiedades"
              className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <ArrowLeft size={15} />
              Volver al listado
            </Link>
          </div>
        </div>
      )}

      {/* ========================================= */}
      {/* FORMULARIO DE EDICIÓN                     */}
      {/* ========================================= */}

      {!loading && !error && property && (
        <>
          <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex min-w-0 items-center gap-4">
              {property.mainImage ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={property.mainImage}
                  alt={property.title}
                  className="h-16 w-20 shrink-0 rounded-lg object-cover"
                />
              ) : (
                <div className="flex h-16 w-20 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
                  <PencilLine size={23} />
                </div>
              )}

              <div className="min-w-0">
                <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                  Editando propiedad
                </p>

                <h2 className="mt-1 truncate text-sm font-semibold text-slate-900 sm:text-base">
                  {property.title}
                </h2>

                <p className="mt-1 truncate text-xs text-slate-500">
                  {property.address}, {property.city}
                </p>
              </div>
            </div>

            <span
              className={`rounded-full px-3 py-1.5 text-[11px] font-semibold ${
                property.active
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {property.active
                ? "Publicación activa"
                : "Publicación desactivada"}
            </span>
          </section>

          <PropertyForm key={property._id} mode="edit" initialData={property} />
        </>
      )}
    </div>
  );
}
