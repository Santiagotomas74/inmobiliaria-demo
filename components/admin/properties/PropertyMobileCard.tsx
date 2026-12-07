"use client";

import Link from "next/link";

import {
  ImageOff,
  MapPin,
  Pencil,
  Copy,
  Trash2,
  Star,
  LoaderCircle,
  Maximize,
  DoorOpen,
} from "lucide-react";

import PropertyStatus from "./PropertyStatus";

import type {
  Property,
  PropertyStatus as Status,
  PropertyType,
  PropertyOperation,
} from "@/types/property";

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

type Props = {
  property: Property;

  busyId: string | null;

  onStatusChange: (id: string, status: Status) => void;

  onToggleActive: (property: Property) => void;

  onToggleFeatured: (property: Property) => void;

  onDuplicate: (property: Property) => void;

  onDelete: (property: Property) => void;
};

/* ========================================= */
/* CONFIGURACIÓN                             */
/* ========================================= */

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
  flex min-h-11 min-w-0 items-center justify-center
  gap-1.5 rounded-lg border px-1.5 py-2
  text-[11px] font-semibold transition-colors
  disabled:cursor-not-allowed disabled:opacity-40
`;

/* ========================================= */
/* FORMATEAR PRECIO                          */
/* ========================================= */

function formatPrice(property: Property) {
  if (property.priceOnRequest) {
    return "Consultar precio";
  }

  return `${property.currency} ${property.price.toLocaleString("es-AR")}`;
}

/* ========================================= */
/* COMPONENTE PRINCIPAL                      */
/* ========================================= */

export default function PropertyMobileCard({
  property,
  busyId,
  onStatusChange,
  onToggleActive,
  onToggleFeatured,
  onDuplicate,
  onDelete,
}: Props) {
  const operation = operationConfig[property.operation];

  const isBusy = busyId === property._id;

  const actionsDisabled = busyId !== null;

  const editUrl = `/admin/propiedades/${property._id}/editar`;

  return (
    <article
      aria-busy={isBusy}
      className={`
        relative min-w-0 overflow-hidden rounded-xl
        border border-slate-200 bg-white shadow-sm
        ${isBusy ? "border-blue-200" : ""}
      `}
    >
      {/* ===================================== */}
      {/* INFORMACIÓN PRINCIPAL                 */}
      {/* ===================================== */}

      <div className="flex min-w-0 items-start gap-3 p-3 sm:p-4">
        {/* IMAGEN */}

        <Link
          href={editUrl}
          className="
            relative flex h-24 w-24 shrink-0
            items-center justify-center overflow-hidden
            rounded-lg bg-slate-100
            sm:h-28 sm:w-32
          "
        >
          {property.mainImage ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={property.mainImage}
              alt={property.title}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          ) : (
            <ImageOff size={28} strokeWidth={1.5} className="text-slate-400" />
          )}

          {property.featured && (
            <div className="absolute left-1.5 top-1.5 rounded-md bg-white/95 p-1 shadow-sm">
              <Star size={13} fill="currentColor" className="text-amber-500" />
            </div>
          )}
        </Link>

        {/* INFORMACIÓN */}

        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
            <span
              className={`
                rounded-full px-2 py-1
                text-[10px] font-semibold
                ${operation.className}
              `}
            >
              {operation.label}
            </span>

            <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-600">
              {typeLabels[property.type]}
            </span>
          </div>

          <Link
            href={editUrl}
            title={property.title}
            className="
              line-clamp-2 break-words text-sm
              font-semibold leading-snug text-slate-800
              hover:text-blue-600
            "
          >
            {property.title}
          </Link>

          <div className="mt-1.5 flex min-w-0 items-start gap-1 text-[11px] text-slate-500">
            <MapPin size={13} className="mt-0.5 shrink-0" />

            <span className="line-clamp-2 break-words">
              {[property.address, property.city].filter(Boolean).join(", ")}
            </span>
          </div>

          <p className="mt-2 break-words text-base font-bold text-slate-900">
            {formatPrice(property)}
          </p>
        </div>
      </div>

      {/* ===================================== */}
      {/* CARACTERÍSTICAS                       */}
      {/* ===================================== */}

      {(property.rooms > 0 || property.surfaceTotal > 0) && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-3 pb-3 sm:px-4">
          {property.rooms > 0 && (
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <DoorOpen size={15} className="text-slate-400" />
              {property.rooms} ambientes
            </div>
          )}

          {property.surfaceTotal > 0 && (
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <Maximize size={14} className="text-slate-400" />
              {property.surfaceTotal} m²
            </div>
          )}
        </div>
      )}

      {/* ===================================== */}
      {/* ESTADO Y VISIBILIDAD                  */}
      {/* ===================================== */}

      <div className="grid grid-cols-2 gap-3 border-y border-slate-100 bg-slate-50/70 px-3 py-3 sm:px-4">
        {/* ESTADO */}

        <div className="col-span-2 min-w-0">
          <p className="mb-2 text-[11px] font-medium text-slate-500">
            Estado de la propiedad
          </p>

          <PropertyStatus
            status={property.status}
            editable
            disabled={actionsDisabled}
            onChange={(status) => onStatusChange(property._id, status)}
          />
        </div>

        {/* VISIBILIDAD */}

        <div className="min-w-0 rounded-lg border border-slate-200 bg-white p-2.5">
          <p className="text-[11px] font-medium text-slate-500">Visibilidad</p>

          <button
            type="button"
            role="switch"
            aria-checked={property.active}
            aria-label={`Visibilidad de ${property.title}`}
            disabled={actionsDisabled}
            onClick={() => onToggleActive(property)}
            className="
              mt-1 flex min-h-10 w-full items-center
              gap-2 text-left
              disabled:cursor-not-allowed disabled:opacity-50
            "
          >
            <span
              className={`
                relative h-6 w-11 shrink-0
                rounded-full transition-colors
                ${property.active ? "bg-emerald-500" : "bg-slate-300"}
              `}
            >
              <span
                className={`
                  absolute left-1 top-1 h-4 w-4
                  rounded-full bg-white shadow-sm
                  transition-transform
                  ${property.active ? "translate-x-5" : "translate-x-0"}
                `}
              />
            </span>

            <span
              className={`text-xs font-semibold ${
                property.active ? "text-emerald-600" : "text-slate-500"
              }`}
            >
              {property.active ? "Activa" : "Oculta"}
            </span>
          </button>
        </div>

        {/* DESTACADA */}

        <div className="min-w-0 rounded-lg border border-slate-200 bg-white p-2.5">
          <p className="text-[11px] font-medium text-slate-500">Destacada</p>

          <button
            type="button"
            aria-pressed={property.featured}
            aria-label={`Destacar ${property.title}`}
            disabled={actionsDisabled}
            onClick={() => onToggleFeatured(property)}
            className="
              mt-1 flex min-h-10 w-full items-center
              gap-2 text-left
              disabled:cursor-not-allowed disabled:opacity-50
            "
          >
            <Star
              size={22}
              fill={property.featured ? "currentColor" : "none"}
              className={`shrink-0 ${
                property.featured ? "text-amber-500" : "text-slate-400"
              }`}
            />

            <span
              className={`text-xs font-semibold ${
                property.featured ? "text-amber-600" : "text-slate-500"
              }`}
            >
              {property.featured ? "Destacada" : "Normal"}
            </span>
          </button>
        </div>
      </div>

      {/* ===================================== */}
      {/* ACCIONES                              */}
      {/* ===================================== */}

      <div className="p-3 sm:p-4">
        {isBusy ? (
          <div
            role="status"
            className="flex min-h-11 items-center justify-center gap-2 text-xs font-medium text-blue-600"
          >
            <LoaderCircle size={18} className="animate-spin" />
            Procesando cambios...
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {/* EDITAR */}

            <Link
              href={editUrl}
              aria-label={`Editar ${property.title}`}
              className={`
                ${actionClass}
                border-blue-100 bg-blue-50 text-blue-700
                hover:bg-blue-100
              `}
            >
              <Pencil size={14} className="shrink-0" />
              Editar
            </Link>

            {/* DUPLICAR */}

            <button
              type="button"
              disabled={actionsDisabled}
              aria-label={`Duplicar ${property.title}`}
              onClick={() => onDuplicate(property)}
              className={`
                ${actionClass}
                border-violet-100 bg-violet-50 text-violet-700
                hover:bg-violet-100
              `}
            >
              <Copy size={14} className="shrink-0" />
              Duplicar
            </button>

            {/* ELIMINAR */}

            <button
              type="button"
              disabled={actionsDisabled}
              aria-label={`Eliminar ${property.title}`}
              onClick={() => onDelete(property)}
              className={`
                ${actionClass}
                border-red-100 bg-red-50 text-red-600
                hover:bg-red-100
              `}
            >
              <Trash2 size={14} className="shrink-0" />
              Eliminar
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
