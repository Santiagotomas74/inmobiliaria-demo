"use client";

import dynamic from "next/dynamic";

import { MapPin, ExternalLink, LoaderCircle } from "lucide-react";

import type { PublicProperty } from "@/types/publicProperty";

import { getPropertyLocation } from "../propertyUtils";

const PropertyLocationMap = dynamic(() => import("./PropertyLocationMap"), {
  ssr: false,

  loading: () => (
    <div className="flex h-full items-center justify-center bg-slate-100">
      <LoaderCircle size={30} className="animate-spin text-brand-secondary" />
    </div>
  ),
});

type Props = {
  property: PublicProperty;
};

/* ========================================= */
/* UBICACIÓN                                 */
/* ========================================= */

export default function PropertyLocation({ property }: Props) {
  const location = getPropertyLocation(property);

  const coordinates = property.location?.coordinates;

  const lng = coordinates?.[0];

  const lat = coordinates?.[1];

  const validCoordinates =
    typeof lat === "number" &&
    typeof lng === "number" &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180;

  return (
    <section>
      <h2 className="text-xl font-bold text-brand-primary sm:text-2xl">
        Ubicación
      </h2>

      <div className="mt-4 flex items-start gap-3">
        <MapPin size={22} className="mt-1 shrink-0 text-brand-secondary" />

        <div>
          {property.address && (
            <p className="font-semibold text-slate-700">{property.address}</p>
          )}

          <p className="text-sm text-slate-500">{location}</p>

          {!property.address && (
            <p className="mt-2 text-xs text-slate-400">
              La dirección exacta se proporciona al consultar por la propiedad.
            </p>
          )}
        </div>
      </div>

      {validCoordinates && (
        <>
          <div className="relative isolate mt-6 h-[330px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 sm:h-[400px]">
            <PropertyLocationMap lat={lat} lng={lng} title={property.title} />
          </div>

          {property.address && (
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand-secondary hover:underline"
            >
              Abrir en Google Maps
              <ExternalLink size={15} />
            </a>
          )}

          {!property.address && (
            <p className="mt-3 text-xs text-slate-500">
              La ubicación indicada en el mapa es aproximada.
            </p>
          )}
        </>
      )}
    </section>
  );
}
