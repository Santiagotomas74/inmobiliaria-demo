import Link from "next/link";

import { ArrowDown, ChevronRight, House } from "lucide-react";

import type { InstitutionalData } from "@/types/institutional";

type Props = {
  data: InstitutionalData["hero"];
  businessName: string;
  showHistory: boolean;
};

export default function InstitutionalHero({
  data,
  businessName,
  showHistory,
}: Props) {
  return (
    <section className="relative isolate flex min-h-[420px] items-center overflow-hidden bg-brand-primary sm:min-h-[500px] lg:min-h-[560px]">
      {/* IMAGEN DE FONDO */}

      {data.image.url && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={data.image.url}
            alt={businessName}
            className="absolute inset-0 -z-20 h-full w-full object-cover"
            fetchPriority="high"
          />

          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-slate-950/90 via-slate-950/65 to-slate-950/35" />
        </>
      )}

      {/* CONTENIDO */}

      <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 lg:px-12">
        {/* BREADCRUMB */}

        <nav
          aria-label="Ruta de navegación"
          className="mb-10 flex items-center gap-2 text-sm text-white/70"
        >
          <Link
            href="/"
            className="flex items-center gap-2 transition-colors hover:text-white"
          >
            <House size={15} />
            Inicio
          </Link>

          <ChevronRight size={14} />

          <span className="text-white">Nosotros</span>
        </nav>

        <div className="max-w-3xl">
          <div className="mb-5 flex items-center gap-3">
            <span className="h-0.5 w-10 bg-brand-accent" />

            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-white/80 sm:text-sm">
              Conocé nuestra inmobiliaria
            </span>
          </div>

          <h1 className="break-words text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
            {data.title || businessName}
          </h1>

          {data.subtitle && (
            <p className="mt-6 max-w-2xl whitespace-pre-line text-base leading-relaxed text-white/80 sm:text-lg lg:text-xl">
              {data.subtitle}
            </p>
          )}

          <div className="mt-9 flex flex-wrap gap-3">
            {showHistory && (
              <a
                href="#nuestra-historia"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-brand-primary transition-colors hover:bg-slate-100"
              >
                Conocé nuestra historia
                <ArrowDown size={17} />
              </a>
            )}

            <Link
              href="/propiedades"
              className="inline-flex items-center justify-center rounded-xl border border-white/40 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              Ver propiedades
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
