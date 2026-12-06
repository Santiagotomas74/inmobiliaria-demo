"use client";

import Link from "next/link";

import { MapPin, ArrowUpRight } from "lucide-react";

import { usePublicSettings } from "@/context/PublicSettingsContext";

import PropertySearch from "./PropertySearch";

/* ========================================= */
/* HERO PRINCIPAL                            */
/* ========================================= */

export default function Hero() {
  const { general, website, location } = usePublicSettings();

  const locationText = [location.city, location.province]
    .filter(Boolean)
    .join(", ");

  return (
    <section className="relative isolate overflow-hidden bg-brand-primary">
      {/* IMAGEN DE FONDO */}

      {website.heroImage.url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={website.heroImage.url}
          alt=""
          fetchPriority="high"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
      )}

      {/* OVERLAY */}

      <div className="absolute inset-0 -z-10 bg-linear-to-r from-black/80 via-black/50 to-black/25" />

      {/* CONTENIDO */}

      <div className="mx-auto max-w-7xl px-5 pb-12 pt-16 sm:px-6 sm:pb-16 sm:pt-24 lg:pb-20 lg:pt-28 xl:px-8">
        <div className="max-w-4xl text-white">
          {locationText && (
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-medium backdrop-blur-sm">
              <MapPin size={15} />

              {locationText}
            </div>
          )}

          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.22em] text-brand-accent sm:text-sm">
            {general.slogan || "Tu próximo hogar comienza acá"}
          </p>

          <h1 className="max-w-3xl text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl xl:text-7xl">
            {website.heroTitle || "Encontrá tu próxima propiedad"}
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg">
            {website.heroSubtitle ||
              "Descubrí propiedades que se adapten a tus necesidades y estilo de vida."}
          </p>
        </div>

        {/* BUSCADOR */}

        <div className="mt-10 max-w-5xl lg:mt-12">
          <PropertySearch />
        </div>

        {/* ACCESO AL MAPA */}

        <Link
          href="/mapa"
          className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-white/90 transition-colors hover:text-brand-accent"
        >
          <MapPin size={17} />
          Prefiero buscar desde el mapa
          <ArrowUpRight size={15} />
        </Link>
      </div>
    </section>
  );
}
