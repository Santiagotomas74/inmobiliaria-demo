"use client";

import { useState } from "react";

import Link from "next/link";

import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  ChartNoAxesCombined,
  MapPin,
  Pencil,
} from "lucide-react";

import type { AnalyticsTopProperty } from "@/types/analytics";

import { ANALYTICS_OPERATION_LABELS } from "./analyticsUtils";

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

type Props = {
  propertyId: string;

  property?: AnalyticsTopProperty;
};

/* ========================================= */
/* IMAGEN                                    */
/* ========================================= */

function PropertyImage({ property }: { property: AnalyticsTopProperty }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="flex h-24 w-28 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100 sm:h-28 sm:w-40">
      {property.mainImage && !failed ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={property.mainImage}
          alt={property.title}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <Building2 size={34} className="text-slate-300" />
      )}
    </div>
  );
}

/* ========================================= */
/* COMPONENTE PRINCIPAL                      */
/* ========================================= */

export default function PropertyAnalyticsHeader({
  propertyId,
  property,
}: Props) {
  const exists = Boolean(property?.operation);

  return (
    <header className="space-y-5">
      {/* VOLVER */}

      <Link
        href="/admin/estadisticas"
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 transition-colors hover:text-blue-600"
      >
        <ArrowLeft size={16} />
        Volver a estadísticas
      </Link>

      {/* ENCABEZADO */}

      <div className="flex items-start gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-blue-600">
          <ChartNoAxesCombined size={25} />
        </div>

        <div>
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
            Estadísticas de propiedad
          </h1>

          <p className="mt-1 text-xs leading-relaxed text-slate-500 sm:text-sm">
            Analizá el rendimiento individual de esta publicación.
          </p>
        </div>
      </div>

      {/* INFORMACIÓN DE LA PROPIEDAD */}

      {property && (
        <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <PropertyImage
              key={`${property.propertyId}:${property.mainImage}`}
              property={property}
            />

            <div className="min-w-0">
              <h2 className="break-words text-lg font-bold text-slate-900 sm:text-xl">
                {property.title}
              </h2>

              {property.city && (
                <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
                  <MapPin size={14} className="shrink-0" />

                  {property.city}
                </p>
              )}

              {property.operation && (
                <span className="mt-2 inline-flex rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-600">
                  {ANALYTICS_OPERATION_LABELS[property.operation] ||
                    property.operation}
                </span>
              )}

              {!exists && (
                <p className="mt-2 text-xs text-amber-600">
                  Propiedad eliminada o no disponible. Se conserva su actividad
                  histórica.
                </p>
              )}

              <p className="mt-2 font-mono text-[10px] text-slate-400">
                REF: {propertyId.slice(-8).toUpperCase()}
              </p>
            </div>
          </div>

          {/* ACCIONES */}

          {exists && (
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <Link
                href={`/admin/propiedades/${propertyId}/editar`}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50"
              >
                <Pencil size={15} />
                Editar propiedad
              </Link>

              <Link
                href={`/propiedades/${propertyId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
              >
                Ver publicación
                <ArrowUpRight size={15} />
              </Link>
            </div>
          )}
        </section>
      )}
    </header>
  );
}
