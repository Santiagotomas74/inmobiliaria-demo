import Link from "next/link";

import { House, ChevronRight, MessageCircle } from "lucide-react";

export default function ContactHero() {
  return (
    <section className="relative isolate overflow-hidden bg-brand-primary py-14 text-white sm:py-20">
      {/* DECORACIÓN */}

      <div
        aria-hidden="true"
        className="absolute -right-20 -top-40 -z-10 h-[450px] w-[450px] rounded-full border-[65px] border-white/5"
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

          <span className="text-white">Contacto</span>
        </nav>

        {/* CONTENIDO */}

        <div className="mx-auto max-w-3xl text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/10">
            <MessageCircle size={30} strokeWidth={1.7} />
          </div>

          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.25em] text-white/70">
            Estamos para ayudarte
          </p>

          <h1 className="mt-3 text-4xl font-bold sm:text-5xl lg:text-6xl">
            Contactanos
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">
            Estamos para acompañarte en cada etapa. Envianos tu consulta y
            nuestro equipo se pondrá en contacto con vos.
          </p>
        </div>
      </div>
    </section>
  );
}
