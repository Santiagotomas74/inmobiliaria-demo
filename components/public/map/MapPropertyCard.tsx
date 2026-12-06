"use client";

import Link from "next/link";

import {
  House,
  MapPin,
  BedDouble,
  Bath,
  Ruler,
  ArrowUpRight,
  Star,
} from "lucide-react";

import type { PublicMapProperty } from "@/types/publicMap";
import FavoriteButton from "@/components/public/favorites/FavoriteButton";
import {
  formatPropertyPrice,
  formatSurface,
  PROPERTY_TYPE_LABELS,
  PROPERTY_OPERATION_LABELS,
} from "../properties/propertyUtils";

type Props = {
  property: PublicMapProperty;

  selected: boolean;

  onSelect: (id: string) => void;
};

export default function MapPropertyCard({
  property,
  selected,
  onSelect,
}: Props) {
  const location = [property.neighborhood, property.city]
    .filter(Boolean)
    .filter((value, index, array) => array.indexOf(value) === index)
    .join(", ");

  return (
    <article
      className={`overflow-hidden rounded-xl border bg-white transition-all ${
        selected
          ? "border-brand-secondary ring-2 ring-brand-secondary/15"
          : "border-slate-200 hover:border-slate-300"
      }`}
    >
      <div className="flex gap-3 p-3">
        {/* IMAGEN */}

        <button
          type="button"
          onClick={() => onSelect(property._id)}
          aria-label={`Ver ${property.title} en el mapa`}
          className="relative h-32 w-28 shrink-0 overflow-hidden rounded-lg bg-slate-100 sm:w-32"
        >
          <div className="absolute right-2 top-2 z-10">
            <FavoriteButton propertyId={property._id} source="property_map" />
          </div>
          {property.mainImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={property.mainImage}
              alt={property.title}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <House size={35} className="text-slate-300" />
            </div>
          )}

          {property.featured && (
            <span className="absolute left-2 top-2 rounded-md bg-white p-1.5 text-amber-500">
              <Star size={13} fill="currentColor" />
            </span>
          )}
        </button>

        {/* INFORMACIÓN */}

        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-bold uppercase tracking-wide text-brand-secondary">
            {PROPERTY_TYPE_LABELS[property.type]}
            {" · "}
            {PROPERTY_OPERATION_LABELS[property.operation]}
          </p>

          <p className="mt-1 text-lg font-bold tracking-tight text-brand-primary">
            {formatPropertyPrice(
              property.price,
              property.currency,
              property.priceOnRequest,
            )}
          </p>

          <Link
            href={`/propiedades/${property._id}`}
            className="mt-1 line-clamp-2 text-sm font-semibold leading-snug text-slate-700 hover:text-brand-secondary"
          >
            {property.title}
          </Link>

          <p className="mt-2 flex items-center gap-1 text-xs text-slate-500">
            <MapPin size={13} className="shrink-0" />

            <span className="truncate">{location}</span>
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
            {property.bedrooms > 0 && (
              <span className="flex items-center gap-1">
                <BedDouble size={14} />

                {property.bedrooms}
              </span>
            )}

            {property.bathrooms > 0 && (
              <span className="flex items-center gap-1">
                <Bath size={14} />

                {property.bathrooms}
              </span>
            )}

            {property.surfaceTotal > 0 && (
              <span className="flex items-center gap-1">
                <Ruler size={14} />

                {formatSurface(property.surfaceTotal)}
              </span>
            )}
          </div>

          {property.status === "reservada" && (
            <p className="mt-2 text-[11px] font-semibold text-amber-600">
              Reservada
            </p>
          )}
        </div>
      </div>

      {/* ACCIONES */}

      <div className="flex items-center justify-between gap-3 border-t border-slate-100 px-3 py-3">
        <button
          type="button"
          onClick={() => onSelect(property._id)}
          aria-pressed={selected}
          className="flex items-center gap-1.5 text-xs font-semibold text-brand-secondary"
        >
          <MapPin size={14} />

          {selected ? "Seleccionada" : "Ver en mapa"}
        </button>

        <Link
          href={`/propiedades/${property._id}`}
          className="flex items-center gap-1.5 text-xs font-semibold text-brand-primary"
        >
          Ver detalle
          <ArrowUpRight size={14} />
        </Link>
      </div>
    </article>
  );
}
