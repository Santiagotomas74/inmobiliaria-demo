import Link from "next/link";

import { Building2, ArrowUpRight, Plus, Pencil, ImageOff } from "lucide-react";

import type { RecentProperty } from "@/types/dashboard";
import type { PropertyStatus } from "@/types/property";

const statusStyles: Record<
  PropertyStatus,
  { label: string; className: string }
> = {
  disponible: {
    label: "Disponible",
    className: "bg-emerald-50 text-emerald-700",
  },
  reservada: {
    label: "Reservada",
    className: "bg-amber-50 text-amber-700",
  },
  vendida: {
    label: "Vendida",
    className: "bg-blue-50 text-blue-700",
  },
  alquilada: {
    label: "Alquilada",
    className: "bg-violet-50 text-violet-700",
  },
};

type Props = {
  properties: RecentProperty[];
};

function formatPrice(property: RecentProperty) {
  if (property.priceOnRequest) {
    return "Consultar";
  }

  return `${property.currency} ${property.price.toLocaleString("es-AR")}`;
}

export default function RecentProperties({ properties }: Props) {
  return (
    <section className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {/* HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Propiedades recientes
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Últimas propiedades incorporadas al sistema
          </p>
        </div>

        <Link
          href="/admin/propiedades"
          className="flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-800"
        >
          Ver todas
          <ArrowUpRight size={15} />
        </Link>
      </div>

      {/* ESTADO VACÍO */}

      {properties.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
          <div className="mb-4 rounded-2xl bg-slate-100 p-5">
            <Building2 size={32} strokeWidth={1.5} className="text-slate-400" />
          </div>

          <h3 className="text-sm font-semibold text-slate-800">
            Todavía no hay propiedades
          </h3>

          <p className="mt-2 max-w-sm text-xs leading-relaxed text-slate-500">
            Comenzá publicando tu primera propiedad para administrar tu catálogo
            inmobiliario.
          </p>

          <Link
            href="/admin/propiedades/nueva"
            className="mt-5 flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Plus size={16} />
            Crear primera propiedad
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Propiedad</th>

                <th className="px-4 py-3 font-semibold">Operación</th>

                <th className="px-4 py-3 font-semibold">Precio</th>

                <th className="px-4 py-3 font-semibold">Estado</th>

                <th className="px-4 py-3 font-semibold">Visibilidad</th>

                <th className="px-5 py-3 text-right font-semibold">Acción</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {properties.map((property) => {
                const status = statusStyles[property.status];

                return (
                  <tr
                    key={property._id}
                    className="transition-colors hover:bg-slate-50"
                  >
                    {/* PROPIEDAD */}

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100">
                          {property.mainImage ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={property.mainImage}
                              alt={property.title}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <ImageOff size={19} className="text-slate-400" />
                          )}
                        </div>

                        <div className="min-w-0">
                          <p className="max-w-[230px] truncate text-xs font-semibold text-slate-800">
                            {property.title}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {property.city}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* OPERACIÓN */}

                    <td className="px-4 py-4 text-xs capitalize text-slate-600">
                      {property.operation.replaceAll("_", " ")}
                    </td>

                    {/* PRECIO */}

                    <td className="whitespace-nowrap px-4 py-4 text-xs font-semibold text-slate-800">
                      {formatPrice(property)}
                    </td>

                    {/* ESTADO */}

                    <td className="px-4 py-4">
                      <span
                        className={`
                          inline-flex rounded-full px-2.5 py-1
                          text-[11px] font-medium
                          ${status.className}
                        `}
                      >
                        {status.label}
                      </span>
                    </td>

                    {/* VISIBILIDAD */}

                    <td className="px-4 py-4">
                      <span
                        className={`
                          inline-flex rounded-full px-2.5 py-1
                          text-[11px] font-medium
                          ${
                            property.active
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-500"
                          }
                        `}
                      >
                        {property.active ? "Activa" : "Oculta"}
                      </span>
                    </td>

                    {/* ACCIÓN */}

                    <td className="px-5 py-4 text-right">
                      <Link
                        href={`/admin/propiedades/${property._id}/editar`}
                        title="Editar propiedad"
                        aria-label={`Editar ${property.title}`}
                        className="inline-flex rounded-lg border border-slate-200 p-2 text-slate-500 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                      >
                        <Pencil size={15} />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
