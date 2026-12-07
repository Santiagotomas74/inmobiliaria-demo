import Link from "next/link";

import {
  Trophy,
  Building2,
  Eye,
  MessageCircle,
  Download,
  Heart,
  Mail,
  ArrowUpRight,
  MapPin,
} from "lucide-react";

import type { AnalyticsTopProperty } from "@/types/analytics";

import {
  ANALYTICS_OPERATION_LABELS,
  formatAnalyticsNumber,
} from "./analyticsUtils";

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

type Props = {
  properties: AnalyticsTopProperty[];
};

/* ========================================= */
/* IMAGEN                                    */
/* ========================================= */

function PropertyImage({ property }: { property: AnalyticsTopProperty }) {
  return (
    <div className="flex h-14 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100">
      {property.mainImage ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={property.mainImage}
          alt={property.title}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      ) : (
        <Building2 size={24} className="text-slate-400" />
      )}
    </div>
  );
}

/* ========================================= */
/* COMPONENTE                                */
/* ========================================= */

export default function AnalyticsTopProperties({ properties }: Props) {
  return (
    <section className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {/* ENCABEZADO */}

      <header className="flex items-start gap-3 border-b border-slate-100 p-4 sm:p-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
          <Trophy size={21} />
        </div>

        <div>
          <h2 className="text-sm font-semibold text-slate-800">
            Propiedades más visitadas
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Ranking de las publicaciones con mayor cantidad de visitas.
          </p>
        </div>
      </header>

      {/* SIN RESULTADOS */}

      {properties.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
          <Building2 size={40} className="text-slate-300" />

          <h3 className="mt-4 text-sm font-semibold text-slate-700">
            Todavía no hay actividad
          </h3>

          <p className="mt-2 max-w-sm text-xs leading-relaxed text-slate-500">
            Las propiedades aparecerán aquí cuando se registren visitas o
            interacciones durante el período seleccionado.
          </p>
        </div>
      ) : (
        <>
          {/* ================================= */}
          {/* TABLA DE ESCRITORIO               */}
          {/* ================================= */}

          <div className="hidden overflow-x-auto xl:block">
            <table className="w-full text-left">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-4 py-4">Posición</th>

                  <th className="px-4 py-4">Propiedad</th>

                  <th className="px-3 py-4 text-center">Visitas</th>

                  <th className="px-3 py-4 text-center">WhatsApp</th>

                  <th className="px-3 py-4 text-center">PDF</th>

                  <th className="px-3 py-4 text-center">Favoritos</th>

                  <th className="px-3 py-4 text-center">Consultas</th>

                  <th className="px-4 py-4 text-right">Acción</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {properties.map((property, index) => (
                  <tr
                    key={property.propertyId}
                    className="transition-colors hover:bg-slate-50"
                  >
                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold ${
                          index === 0
                            ? "bg-amber-100 text-amber-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {index + 1}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <PropertyImage property={property} />

                        <div className="min-w-0">
                          <p className="max-w-60 truncate text-sm font-semibold text-slate-800">
                            {property.title}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {property.city || "Sin ubicación"}
                          </p>

                          {property.operation && (
                            <p className="mt-1 text-[11px] font-medium text-blue-600">
                              {ANALYTICS_OPERATION_LABELS[property.operation] ||
                                property.operation}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-3 py-4 text-center text-sm font-bold text-blue-600">
                      {formatAnalyticsNumber(property.views)}
                    </td>

                    <td className="px-3 py-4 text-center text-sm text-slate-600">
                      {formatAnalyticsNumber(property.whatsappClicks)}
                    </td>

                    <td className="px-3 py-4 text-center text-sm text-slate-600">
                      {formatAnalyticsNumber(property.pdfDownloads)}
                    </td>

                    <td className="px-3 py-4 text-center text-sm text-slate-600">
                      {formatAnalyticsNumber(property.favoritesAdded)}
                    </td>

                    <td className="px-3 py-4 text-center text-sm text-slate-600">
                      {formatAnalyticsNumber(property.contactsReceived)}
                    </td>

                    <td className="px-4 py-4 text-right">
                      {property.operation ? (
                        <Link
                          href={`/admin/propiedades/${property.propertyId}/editar`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                        >
                          Ver
                          <ArrowUpRight size={14} />
                        </Link>
                      ) : (
                        <span className="text-xs text-slate-400">
                          No disponible
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* ================================= */}
          {/* TARJETAS MOBILE Y TABLET          */}
          {/* ================================= */}

          <div className="grid gap-3 p-3 md:grid-cols-2 xl:hidden">
            {properties.map((property, index) => {
              const metrics = [
                {
                  label: "Visitas",
                  value: property.views,
                  icon: Eye,
                  color: "text-blue-600",
                },
                {
                  label: "WhatsApp",
                  value: property.whatsappClicks,
                  icon: MessageCircle,
                  color: "text-emerald-600",
                },
                {
                  label: "PDF",
                  value: property.pdfDownloads,
                  icon: Download,
                  color: "text-orange-600",
                },
                {
                  label: "Favoritos",
                  value: property.favoritesAdded,
                  icon: Heart,
                  color: "text-pink-600",
                },
                {
                  label: "Consultas",
                  value: property.contactsReceived,
                  icon: Mail,
                  color: "text-cyan-600",
                },
              ];

              return (
                <article
                  key={property.propertyId}
                  className="min-w-0 rounded-xl border border-slate-200 p-3"
                >
                  {/* PROPIEDAD */}

                  <div className="flex items-start gap-3">
                    <PropertyImage property={property} />

                    <div className="min-w-0 flex-1">
                      <p className="break-words text-sm font-semibold text-slate-800">
                        {property.title}
                      </p>

                      <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                        <MapPin size={12} />

                        {property.city || "Sin ubicación"}
                      </p>
                    </div>

                    <span className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-bold text-slate-600">
                      #{index + 1}
                    </span>
                  </div>

                  {/* MÉTRICAS */}

                  <div className="mt-4 grid grid-cols-2 gap-2 min-[420px]:grid-cols-3">
                    {metrics.map((metric) => {
                      const Icon = metric.icon;

                      return (
                        <div
                          key={metric.label}
                          className="rounded-lg bg-slate-50 p-2.5"
                        >
                          <div className="flex items-center gap-1.5">
                            <Icon size={14} className={metric.color} />

                            <span className="text-[10px] text-slate-500">
                              {metric.label}
                            </span>
                          </div>

                          <p className="mt-1.5 text-base font-bold text-slate-800">
                            {formatAnalyticsNumber(metric.value)}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {/* ACCIÓN */}

                  {property.operation && (
                    <Link
                      href={`/admin/propiedades/${property.propertyId}/editar`}
                      className="mt-3 flex items-center justify-center gap-2 rounded-lg border border-slate-200 py-2.5 text-xs font-semibold text-blue-600 hover:bg-blue-50"
                    >
                      Ver propiedad
                      <ArrowUpRight size={14} />
                    </Link>
                  )}
                </article>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
