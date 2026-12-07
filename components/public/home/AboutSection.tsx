"use client";

import Link from "next/link";

import { ArrowRight, Building2 } from "lucide-react";

import { usePublicSettings } from "@/context/PublicSettingsContext";

/* ========================================= */
/* SOBRE NOSOTROS                            */
/* ========================================= */

export default function AboutSection() {
  const settings = usePublicSettings();

  const { aboutTitle, aboutDescription, aboutImage } = settings.website;

  return (
    <section className="bg-slate-50 py-16 lg:py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-6 lg:grid-cols-2 xl:px-8">
        {/* ===================================== */}
        {/* IMAGEN                                */}
        {/* ===================================== */}

        <div className="relative flex h-72 w-full items-center justify-center overflow-hidden rounded-3xl bg-brand-primary/5 sm:h-80 lg:h-96">
          {aboutImage?.url ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={aboutImage.url}
              alt={`Sobre nosotros - ${settings.general.businessName}`}
              className="absolute inset-0 h-full w-full object-cover"
              loading="lazy"
              decoding="async"
            />
          ) : (
            <Building2
              size={100}
              strokeWidth={0.8}
              className="text-brand-primary/25"
            />
          )}
        </div>

        {/* ===================================== */}
        {/* CONTENIDO                             */}
        {/* ===================================== */}

        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-secondary">
            Sobre nosotros
          </p>

          <h2 className="mt-4 text-3xl font-bold tracking-tight text-brand-primary sm:text-4xl">
            {aboutTitle || "Tu inmobiliaria de confianza"}
          </h2>

          <p className="mt-6 whitespace-pre-line break-words text-base leading-8 text-slate-500">
            {aboutDescription ||
              "Nuestro objetivo es acompañarte en cada operación inmobiliaria, brindándote información y asesoramiento personalizado durante todo el proceso."}
          </p>

          <Link
            href="/nosotros"
            className="mt-8 inline-flex items-center gap-3 rounded-lg border border-brand-primary px-6 py-3.5 text-sm font-semibold text-brand-primary transition-colors hover:bg-brand-primary hover:text-white"
          >
            Conocé más sobre nosotros
            <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </section>
  );
}
