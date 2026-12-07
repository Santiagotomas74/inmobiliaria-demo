import Link from "next/link";

import { ChevronRight, ArrowLeft, MapPin, Star } from "lucide-react";

import PropertyViewTracker from "./PropertyViewTracker";
import type { PublicProperty } from "@/types/publicProperty";

import {
  PROPERTY_TYPE_LABELS,
  PROPERTY_OPERATION_LABELS,
  PROPERTY_OPERATION_STYLES,
  formatPropertyPrice,
  getPropertyLocation,
  getPropertyImage,
} from "../propertyUtils";

import PropertyGallery from "./PropertyGallery";

import PropertyFeatures from "./PropertyFeatures";

import PropertyVideo from "./PropertyVideo";
import PropertyPdfButton from "@/components/public/properties/detail/PropertyPdfButton";
import PropertyLocation from "./PropertyLocation";

import PropertyContactCard from "./PropertyContactCard";

import PropertyShareButton from "./PropertyShareButton";
import FavoriteButton from "@/components/public/favorites/FavoriteButton";

import SimilarProperties from "./SimilarProperties";

type Props = {
  property: PublicProperty;
};

/* ========================================= */
/* DETALLE DE PROPIEDAD                      */
/* ========================================= */

export default function PropertyDetail({ property }: Props) {
  const price = formatPropertyPrice(
    property.price,

    property.currency,

    property.priceOnRequest,
  );

  const location = getPropertyLocation(property);

  return (
    <>
      <section className="bg-white">
        <PropertyViewTracker propertyId={property._id} />
        <div className="mx-auto max-w-7xl px-5 pb-14 pt-6 sm:px-6 lg:pb-20 xl:px-8">
          {/* BREADCRUMBS */}

          <nav
            aria-label="Ruta de navegación"
            className="mb-7 flex flex-wrap items-center gap-2 text-xs text-slate-500"
          >
            <Link href="/" className="hover:text-brand-secondary">
              Inicio
            </Link>

            <ChevronRight size={13} />

            <Link href="/propiedades" className="hover:text-brand-secondary">
              Propiedades
            </Link>

            <ChevronRight size={13} />

            <span className="font-medium text-brand-primary">
              {PROPERTY_TYPE_LABELS[property.type]}
            </span>
          </nav>

          {/* ENCABEZADO */}

          <div className="mb-7">
            <div className="flex flex-wrap items-center justify-between gap-4">
              {/* ETIQUETAS */}

              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-md px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide ${
                    PROPERTY_OPERATION_STYLES[property.operation]
                  }`}
                >
                  {PROPERTY_OPERATION_LABELS[property.operation]}
                </span>

                <span className="rounded-md bg-slate-100 px-3 py-1.5 text-[11px] font-semibold uppercase text-slate-600">
                  {PROPERTY_TYPE_LABELS[property.type]}
                </span>

                {property.featured && (
                  <span className="flex items-center gap-1.5 rounded-md bg-amber-50 px-3 py-1.5 text-[11px] font-semibold text-amber-700">
                    <Star size={13} fill="currentColor" />
                    Destacada
                  </span>
                )}

                {property.status === "reservada" && (
                  <span className="rounded-md bg-amber-100 px-3 py-1.5 text-[11px] font-semibold text-amber-800">
                    Reservada
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <FavoriteButton
                  propertyId={property._id}
                  variant="button"
                  source="property_detail"
                />

                <PropertyShareButton
                  propertyId={property._id}
                  propertyTitle={property.title}
                />

                <PropertyPdfButton
                  propertyId={property._id}
                  propertyTitle={property.title}
                />
              </div>
            </div>

            <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight text-brand-primary sm:text-4xl lg:text-5xl">
              {property.title}
            </h1>

            {location && (
              <p className="mt-4 flex items-start gap-2 text-sm text-slate-500">
                <MapPin size={18} className="shrink-0 text-brand-secondary" />

                {[property.address, location].filter(Boolean).join(", ")}
              </p>
            )}
          </div>

          {/* GALERÍA */}
          <PropertyGallery
            key={property._id}
            images={property.images}
            mainImage={property.mainImage}
            title={property.title}
          />

          {/* CONTENIDO */}

          <div className="mt-10 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_370px]">
            {/* INFORMACIÓN PRINCIPAL */}

            <div className="min-w-0 space-y-10">
              {/* PRECIO */}

              <section className="border-b border-slate-200 pb-8">
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                  {PROPERTY_OPERATION_LABELS[property.operation]}
                </p>

                <p className="mt-3 text-4xl font-bold tracking-tight text-brand-primary sm:text-5xl">
                  {price}

                  {property.operation === "alquiler" &&
                    !property.priceOnRequest &&
                    property.price > 0 && (
                      <span className="ml-2 text-sm font-normal text-slate-400">
                        / mes
                      </span>
                    )}
                </p>

                {property.expenses > 0 && (
                  <p className="mt-3 text-sm text-slate-500">
                    Expensas:{" "}
                    <span className="font-semibold text-slate-700">
                      ${" "}
                      {new Intl.NumberFormat("es-AR").format(property.expenses)}
                    </span>
                  </p>
                )}
              </section>

              {/* DESCRIPCIÓN */}

              {property.description && (
                <section>
                  <h2 className="text-xl font-bold text-brand-primary sm:text-2xl">
                    Descripción de la propiedad
                  </h2>

                  <p className="mt-5 whitespace-pre-line break-words text-sm leading-8 text-slate-600 sm:text-base">
                    {property.description}
                  </p>
                </section>
              )}

              {/* CARACTERÍSTICAS */}

              <PropertyFeatures property={property} />

              {/* VIDEO */}

              <PropertyVideo
                videoUrl={property.videoUrl}
                virtualTourUrl={property.virtualTourUrl}
                poster={getPropertyImage(property)}
              />

              {/* UBICACIÓN */}

              <PropertyLocation property={property} />

              {/* REFERENCIA */}

              <div className="rounded-xl bg-slate-50 px-5 py-4 text-xs text-slate-500">
                Referencia de propiedad:{" "}
                <span className="font-mono font-semibold text-slate-700">
                  {property._id.slice(-8).toUpperCase()}
                </span>
              </div>
            </div>

            {/* CONTACTO */}

            <div className="lg:sticky lg:top-28">
              <PropertyContactCard property={property} />
            </div>
          </div>

          {/* VOLVER */}

          <div className="mt-10">
            <Link
              href="/propiedades"
              className="inline-flex items-center gap-2 text-sm font-semibold text-brand-secondary hover:underline"
            >
              <ArrowLeft size={18} />
              Volver al catálogo
            </Link>
          </div>
        </div>
      </section>

      {/* PROPIEDADES SIMILARES */}

      <SimilarProperties property={property} />
    </>
  );
}
