import Link from "next/link";

import {
  House,
  ChevronRight,
  ChartNoAxesCombined,
  ArrowDown,
} from "lucide-react";

export default function ValuationHero() {
  return (
    <section className="relative isolate overflow-hidden bg-brand-primary py-14 text-white sm:py-20">
      {/* DECORACIÓN */}

      <div
        aria-hidden="true"
        className="absolute -right-24 -top-40 -z-10 h-[450px] w-[450px] rounded-full border-[65px] border-white/5"
      />

      <div
        aria-hidden="true"
        className="absolute -bottom-48 -left-24 -z-10 h-[400px] w-[400px] rounded-full border-[55px] border-white/5"
      />

      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* BREADCRUMB */}

        <nav
          aria-label="Ruta de navegación"
          className="mb-9 flex items-center gap-2 text-sm text-white/70"
        >
          <Link href="/" className="flex items-center gap-2 hover:text-white">
            <House size={15} />
            Inicio
          </Link>

          <ChevronRight size={14} />

          <span className="text-white">Tasaciones</span>
        </nav>

        {/* CONTENIDO */}

        <div className="mx-auto max-w-3xl text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/10">
            <ChartNoAxesCombined size={32} strokeWidth={1.7} />
          </div>

          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.25em] text-white/70">
            Conocé el valor de tu inmueble
          </p>

          <h1 className="mt-3 text-4xl font-bold sm:text-5xl lg:text-6xl">
            Solicitá una tasación
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg">
            Conocé el valor de mercado de tu propiedad. Nuestro equipo analizará
            las características de tu inmueble para brindarte asesoramiento
            personalizado.
          </p>

          <a
            href="#solicitar-tasacion"
            className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-brand-primary transition-colors hover:bg-slate-100"
          >
            Solicitar tasación
            <ArrowDown size={18} />
          </a>
        </div>
      </div>
    </section>
  );
}
