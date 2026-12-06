import Link from "next/link";

import {
  BedDouble,
  Bath,
  CarFront,
  Ruler,
  MapPin,
  ArrowRight,
  House,
  Star,
  Layers,
} from "lucide-react";

import type { PublicProperty } from "@/types/publicProperty";
import FavoriteButton from "@/components/public/favorites/FavoriteButton";

import {
  PROPERTY_TYPE_LABELS,
  PROPERTY_OPERATION_LABELS,
  PROPERTY_OPERATION_STYLES,
  formatPropertyPrice,
  formatSurface,
  getPropertyLocation,
  getPropertyImage,
  getPropertyUrl,
} from "./propertyUtils";

type Props = {
  property: PublicProperty;
};

/* ========================================= */
/* TARJETA DE PROPIEDAD                      */
/* ========================================= */

export default function PropertyCard({ property }: Props) {
  const image = getPropertyImage(property);

  const href = getPropertyUrl(property._id);

  const location = getPropertyLocation(property);

  const price = formatPropertyPrice(
    property.price,
    property.currency,
    property.priceOnRequest,
  );

  const features = [
    {
      icon: BedDouble,
      value: property.bedrooms,
      label: `${property.bedrooms} dorm.`,
    },
    {
      icon: Bath,
      value: property.bathrooms,
      label: `${property.bathrooms} baños`,
    },
    {
      icon: CarFront,
      value: property.garages,
      label: `${property.garages} coch.`,
    },
    {
      icon: Ruler,
      value: property.surfaceTotal,
      label: formatSurface(property.surfaceTotal),
    },
  ].filter((feature) => feature.value > 0);

  return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      {/* IMAGEN */}

      <Link
        href={href}
        aria-label={`Ver ${property.title}`}
        className="relative block aspect-[16/11] overflow-hidden bg-slate-100"
      >
        <div className="absolute right-3 top-3 z-10">
          <FavoriteButton propertyId={property._id} source="property_card" />
        </div>
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={property.title}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-slate-300">
            <House size={64} strokeWidth={1} />
          </div>
        )}

        {/* OPERACIÓN */}

        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          <span
            className={`rounded-md px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide shadow-sm ${
              PROPERTY_OPERATION_STYLES[property.operation]
            }`}
          >
            {PROPERTY_OPERATION_LABELS[property.operation]}
          </span>

          {property.status === "reservada" && (
            <span className="rounded-md bg-amber-100 px-3 py-1.5 text-[10px] font-bold uppercase text-amber-800">
              Reservada
            </span>
          )}
        </div>

        {/* CANTIDAD DE IMÁGENES */}

        {property.images.length > 1 && (
          <div className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-md bg-black/55 px-2.5 py-1.5 text-xs text-white backdrop-blur-sm">
            <Layers size={13} />

            {property.images.length}
          </div>
        )}
      </Link>

      {/* INFORMACIÓN */}

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-brand-secondary">
            {PROPERTY_TYPE_LABELS[property.type]}
          </span>

          {property.featured && (
            <span className="flex items-center gap-1 text-[11px] font-medium text-amber-600">
              <Star size={13} fill="currentColor" />
              Destacada
            </span>
          )}
        </div>

        {/* PRECIO */}

        <p className="text-2xl font-bold tracking-tight text-brand-primary">
          {price}

          {property.operation === "alquiler" &&
            !property.priceOnRequest &&
            property.price > 0 && (
              <span className="ml-1 text-xs font-normal text-slate-400">
                / mes
              </span>
            )}
        </p>

        {/* TÍTULO */}

        <Link
          href={href}
          className="mt-3 line-clamp-2 text-base font-semibold leading-relaxed text-slate-800 transition-colors hover:text-brand-secondary"
        >
          {property.title}
        </Link>

        {/* UBICACIÓN */}

        {location && (
          <div className="mt-2 flex items-start gap-1.5 text-xs text-slate-500">
            <MapPin size={15} className="mt-0.5 shrink-0" />

            <span className="line-clamp-2">{location}</span>
          </div>
        )}

        {/* CARACTERÍSTICAS */}

        <div className="mt-auto pt-5">
          {features.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-y border-slate-100 py-4">
              {features.map((feature) => {
                const Icon = feature.icon;

                return (
                  <div
                    key={feature.label}
                    className="flex flex-col items-center gap-1.5 text-slate-500"
                  >
                    <Icon size={19} strokeWidth={1.6} />

                    <span className="text-[11px]">{feature.label}</span>
                  </div>
                );
              })}
            </div>
          )}

          {/* VER DETALLE */}

          <Link
            href={href}
            className="mt-4 flex items-center justify-between text-sm font-semibold text-brand-secondary"
          >
            Ver propiedad
            <ArrowRight
              size={18}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>
      </div>
    </article>
  );
}
