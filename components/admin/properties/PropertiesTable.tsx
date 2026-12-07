"use client";

import Link from "next/link";

import {
  Building2,
  ImageOff,
  MapPin,
  Pencil,
  Trash2,
  Copy,
  Star,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  LoaderCircle,
  Plus,
  SearchX,
} from "lucide-react";

import PropertyStatus from "./PropertyStatus";
import PropertyMobileCard from "./PropertyMobileCard";

import type {
  Property,
  Pagination,
  PropertyStatus as Status,
  PropertyType,
  PropertyOperation,
} from "@/types/property";

type Props = {
  properties: Property[];
  pagination: Pagination;
  loading: boolean;
  busyId: string | null;

  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;

  onStatusChange: (id: string, status: Status) => void;
  onToggleActive: (property: Property) => void;
  onToggleFeatured: (property: Property) => void;
  onDuplicate: (property: Property) => void;
  onDelete: (property: Property) => void;
};

const typeLabels: Record<PropertyType, string> = {
  casa: "Casa",
  departamento: "Departamento",
  ph: "PH",
  terreno: "Terreno",
  local: "Local",
  oficina: "Oficina",
  galpon: "Galpón",
  quinta: "Quinta",
  duplex: "Dúplex",
  cochera: "Cochera",
  otro: "Otro",
};

const operationConfig: Record<
  PropertyOperation,
  { label: string; className: string }
> = {
  venta: {
    label: "Venta",
    className: "bg-blue-50 text-blue-700",
  },

  alquiler: {
    label: "Alquiler",
    className: "bg-emerald-50 text-emerald-700",
  },

  alquiler_temporario: {
    label: "Temporario",
    className: "bg-violet-50 text-violet-700",
  },
};

const actionClass = `
  inline-flex h-8 w-8 items-center justify-center
  rounded-lg border border-slate-200
  text-slate-500 transition-colors
  disabled:cursor-not-allowed disabled:opacity-40
`;

function formatPrice(property: Property) {
  if (property.priceOnRequest) {
    return "Consultar";
  }

  return `${property.currency} ${property.price.toLocaleString("es-AR")}`;
}

/* ========================================= */
/* SKELETON                                  */
/* ========================================= */

function TableSkeleton() {
  return (
    <div className="animate-pulse space-y-3 p-4">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="flex items-center gap-4 border-b border-slate-100 pb-3"
        >
          <div className="h-14 w-20 shrink-0 rounded-lg bg-slate-200" />

          <div className="flex-1 space-y-2">
            <div className="h-3 w-2/3 rounded bg-slate-200" />
            <div className="h-3 w-1/3 rounded bg-slate-100" />
          </div>

          <div className="hidden h-6 w-20 rounded bg-slate-100 md:block" />
          <div className="hidden h-6 w-24 rounded bg-slate-100 lg:block" />
          <div className="h-8 w-20 rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

/* ========================================= */
/* TABLA                                     */
/* ========================================= */

export default function PropertiesTable({
  properties,
  pagination,
  loading,
  busyId,
  onPageChange,
  onLimitChange,
  onStatusChange,
  onToggleActive,
  onToggleFeatured,
  onDuplicate,
  onDelete,
}: Props) {
  const start =
    pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;

  const end = Math.min(pagination.page * pagination.limit, pagination.total);

  const paginationButtonClass = `
  flex h-10 w-10 shrink-0 items-center justify-center
  rounded-lg border border-slate-200
  bg-white text-slate-600
  transition-colors hover:bg-slate-50
  disabled:cursor-not-allowed disabled:opacity-40
  xl:h-8 xl:w-8
`;

  return (
    <section className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {/* HEADER */}

      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-3 py-4 sm:px-5">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
            <Building2 size={19} />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Listado de propiedades
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              {loading
                ? "Cargando propiedades..."
                : `${pagination.total} propiedades encontradas`}
            </p>
          </div>
        </div>

        {loading && (
          <LoaderCircle size={19} className="animate-spin text-blue-600" />
        )}
      </div>

      {/* CARGA */}

      {loading && <TableSkeleton />}

      {/* ESTADO VACÍO */}

      {!loading && properties.length === 0 && (
        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <div className="mb-4 rounded-2xl bg-slate-100 p-5">
            <SearchX size={34} strokeWidth={1.5} className="text-slate-400" />
          </div>

          <h3 className="text-sm font-semibold text-slate-800">
            No se encontraron propiedades
          </h3>

          <p className="mt-2 max-w-sm text-xs leading-relaxed text-slate-500">
            Probá modificando los filtros de búsqueda o incorporá una nueva
            propiedad al catálogo.
          </p>

          <Link
            href="/admin/propiedades/nueva"
            className="mt-5 flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Plus size={16} />
            Nueva propiedad
          </Link>
        </div>
      )}
      {/* ========================================= */}
      {/* PROPIEDADES MOBILE Y TABLET               */}
      {/* ========================================= */}

      {!loading && properties.length > 0 && (
        <div
          className="
      grid min-w-0 grid-cols-1 gap-3
      bg-slate-50/50 p-3
      md:grid-cols-2 md:gap-4 md:p-4
      xl:hidden
    "
        >
          {properties.map((property) => (
            <PropertyMobileCard
              key={property._id}
              property={property}
              busyId={busyId}
              onStatusChange={onStatusChange}
              onToggleActive={onToggleActive}
              onToggleFeatured={onToggleFeatured}
              onDuplicate={onDuplicate}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}

      {/* TABLA DE PROPIEDADES DESKTOP */}

      {!loading && properties.length > 0 && (
        <div className="hidden w-full overflow-x-auto xl:block">
          <table className="w-full min-w-[1080px] text-left">
            <thead className="border-b border-slate-200 bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Propiedad</th>

                <th className="px-3 py-3 font-semibold">Tipo</th>

                <th className="px-3 py-3 font-semibold">Operación</th>

                <th className="px-3 py-3 font-semibold">Precio</th>

                <th className="px-3 py-3 font-semibold">Estado</th>

                <th className="px-3 py-3 text-center font-semibold">
                  Visibilidad
                </th>

                <th className="px-3 py-3 text-center font-semibold">
                  Destacada
                </th>

                <th className="px-5 py-3 text-right font-semibold">Acciones</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {properties.map((property) => {
                const operation = operationConfig[property.operation];

                const isBusy = busyId === property._id;

                const actionsDisabled = busyId !== null;

                return (
                  <tr
                    key={property._id}
                    className={`
                      transition-colors hover:bg-slate-50/80
                      ${isBusy ? "bg-blue-50/40" : ""}
                    `}
                  >
                    {/* INFORMACIÓN PRINCIPAL */}

                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-14 w-[76px] shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100">
                          {property.mainImage ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={property.mainImage}
                              alt={property.title}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <ImageOff
                              size={22}
                              strokeWidth={1.5}
                              className="text-slate-400"
                            />
                          )}
                        </div>

                        <div className="min-w-0">
                          <Link
                            href={`/admin/propiedades/${property._id}/editar`}
                            title={property.title}
                            className="block max-w-[200px] truncate text-xs font-semibold text-slate-800 hover:text-blue-600"
                          >
                            {property.title}
                          </Link>

                          <div className="mt-1 flex items-center gap-1 text-[11px] text-slate-500">
                            <MapPin size={12} className="shrink-0" />

                            <span className="max-w-[185px] truncate">
                              {property.address}, {property.city}
                            </span>
                          </div>

                          <p className="mt-1 text-[10px] text-slate-400">
                            {property.rooms > 0 && `${property.rooms} amb. · `}

                            {property.surfaceTotal > 0
                              ? `${property.surfaceTotal} m²`
                              : "Sin superficie"}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* TIPO */}

                    <td className="whitespace-nowrap px-3 py-3 text-xs text-slate-600">
                      {typeLabels[property.type]}
                    </td>

                    {/* OPERACIÓN */}

                    <td className="px-3 py-3">
                      <span
                        className={`
                          inline-flex whitespace-nowrap
                          rounded-full px-2.5 py-1
                          text-[11px] font-medium
                          ${operation.className}
                        `}
                      >
                        {operation.label}
                      </span>
                    </td>

                    {/* PRECIO */}

                    <td className="whitespace-nowrap px-3 py-3 text-xs font-semibold text-slate-800">
                      {formatPrice(property)}
                    </td>

                    {/* ESTADO */}

                    <td className="px-3 py-3">
                      <PropertyStatus
                        status={property.status}
                        editable
                        disabled={actionsDisabled}
                        onChange={(status) =>
                          onStatusChange(property._id, status)
                        }
                      />
                    </td>

                    {/* VISIBILIDAD */}

                    <td className="px-3 py-3 text-center">
                      <div className="flex flex-col items-center gap-1">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={property.active}
                          aria-label={`Visibilidad de ${property.title}`}
                          disabled={actionsDisabled}
                          onClick={() => onToggleActive(property)}
                          title={
                            property.active
                              ? "Desactivar propiedad"
                              : "Activar propiedad"
                          }
                          className={`
                            relative h-5 w-9 rounded-full
                            transition-colors
                            disabled:cursor-not-allowed
                            disabled:opacity-50
                            ${
                              property.active
                                ? "bg-emerald-500"
                                : "bg-slate-300"
                            }
                          `}
                        >
                          <span
                            className={`
                              absolute left-0.5 top-0.5
                              h-4 w-4 rounded-full
                              bg-white shadow-sm
                              transition-transform
                              ${
                                property.active
                                  ? "translate-x-4"
                                  : "translate-x-0"
                              }
                            `}
                          />
                        </button>

                        <span
                          className={`text-[10px] ${
                            property.active
                              ? "text-emerald-600"
                              : "text-slate-400"
                          }`}
                        >
                          {property.active ? "Activa" : "Oculta"}
                        </span>
                      </div>
                    </td>

                    {/* DESTACADA */}

                    <td className="px-3 py-3 text-center">
                      <button
                        type="button"
                        disabled={actionsDisabled}
                        aria-pressed={property.featured}
                        aria-label={`Destacar ${property.title}`}
                        onClick={() => onToggleFeatured(property)}
                        title={
                          property.featured
                            ? "Quitar de destacadas"
                            : "Marcar como destacada"
                        }
                        className={`
                          rounded-lg p-2 transition-colors
                          disabled:cursor-not-allowed
                          disabled:opacity-50
                          ${
                            property.featured
                              ? "text-amber-500 hover:bg-amber-50"
                              : "text-slate-300 hover:bg-slate-100 hover:text-amber-500"
                          }
                        `}
                      >
                        <Star
                          size={19}
                          fill={property.featured ? "currentColor" : "none"}
                        />
                      </button>
                    </td>

                    {/* ACCIONES */}

                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        {isBusy ? (
                          <div className="flex h-8 w-[108px] items-center justify-center">
                            <LoaderCircle
                              size={19}
                              className="animate-spin text-blue-600"
                            />
                          </div>
                        ) : (
                          <>
                            <Link
                              href={`/admin/propiedades/${property._id}/editar`}
                              title="Editar propiedad"
                              aria-label={`Editar ${property.title}`}
                              className={`${actionClass} hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600`}
                            >
                              <Pencil size={14} />
                            </Link>

                            <button
                              type="button"
                              disabled={actionsDisabled}
                              onClick={() => onDuplicate(property)}
                              title="Duplicar propiedad"
                              aria-label={`Duplicar ${property.title}`}
                              className={`${actionClass} hover:border-violet-200 hover:bg-violet-50 hover:text-violet-600`}
                            >
                              <Copy size={14} />
                            </button>

                            <button
                              type="button"
                              disabled={actionsDisabled}
                              onClick={() => onDelete(property)}
                              title="Eliminar propiedad"
                              aria-label={`Eliminar ${property.title}`}
                              className={`${actionClass} hover:border-red-200 hover:bg-red-50 hover:text-red-600`}
                            >
                              <Trash2 size={14} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* ========================================= */}
      {/* PAGINACIÓN RESPONSIVE                    */}
      {/* ========================================= */}

      <div className="flex flex-col gap-4 border-t border-slate-200 px-3 py-4 sm:px-5 xl:flex-row xl:items-center xl:justify-between">
        {/* INFORMACIÓN Y CANTIDAD POR PÁGINA */}

        <div className="flex flex-wrap items-center justify-between gap-3 xl:justify-start">
          <p className="text-xs text-slate-500">
            Mostrando{" "}
            <span className="font-semibold text-slate-700">
              {start} - {end}
            </span>{" "}
            de{" "}
            <span className="font-semibold text-slate-700">
              {pagination.total}
            </span>
          </p>

          <select
            aria-label="Propiedades por página"
            disabled={loading}
            value={pagination.limit}
            onChange={(event) => onLimitChange(Number(event.target.value))}
            className="
        h-10 rounded-lg border border-slate-200
        bg-white px-2.5 text-xs text-slate-600
        outline-none disabled:opacity-50
      "
          >
            <option value={10}>10 por página</option>

            <option value={20}>20 por página</option>

            <option value={50}>50 por página</option>

            <option value={100}>100 por página</option>
          </select>
        </div>

        {/* CONTROLES */}

        <div className="flex items-center justify-center gap-1.5 sm:gap-2">
          {/* PRIMERA PÁGINA */}

          <button
            type="button"
            title="Primera página"
            aria-label="Primera página"
            disabled={loading || !pagination.hasPreviousPage}
            onClick={() => onPageChange(1)}
            className={paginationButtonClass}
          >
            <ChevronsLeft size={17} />
          </button>

          {/* ANTERIOR */}

          <button
            type="button"
            title="Página anterior"
            aria-label="Página anterior"
            disabled={loading || !pagination.hasPreviousPage}
            onClick={() => onPageChange(pagination.page - 1)}
            className={paginationButtonClass}
          >
            <ChevronLeft size={17} />
          </button>

          {/* PÁGINA ACTUAL */}

          <div className="min-w-0 px-2 text-center">
            <p className="text-xs font-semibold text-slate-700">
              {pagination.page} de {Math.max(1, pagination.totalPages)}
            </p>
          </div>

          {/* SIGUIENTE */}

          <button
            type="button"
            title="Página siguiente"
            aria-label="Página siguiente"
            disabled={loading || !pagination.hasNextPage}
            onClick={() => onPageChange(pagination.page + 1)}
            className={paginationButtonClass}
          >
            <ChevronRight size={17} />
          </button>

          {/* ÚLTIMA PÁGINA */}

          <button
            type="button"
            title="Última página"
            aria-label="Última página"
            disabled={loading || !pagination.hasNextPage}
            onClick={() => onPageChange(pagination.totalPages)}
            className={paginationButtonClass}
          >
            <ChevronsRight size={17} />
          </button>
        </div>
      </div>
    </section>
  );
}
