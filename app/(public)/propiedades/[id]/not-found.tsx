import Link from "next/link";

import { House, ArrowLeft, Search } from "lucide-react";

export default function PropertyNotFound() {
  return (
    <section className="flex min-h-[65vh] items-center justify-center bg-slate-50 px-5 py-16">
      <div className="max-w-lg text-center">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-brand-primary/5">
          <House
            size={45}
            strokeWidth={1.4}
            className="text-brand-primary/40"
          />
        </div>

        <p className="mt-6 text-xs font-bold uppercase tracking-widest text-brand-secondary">
          Propiedad no disponible
        </p>

        <h1 className="mt-3 text-3xl font-bold text-brand-primary sm:text-4xl">
          Esta propiedad ya no está disponible
        </h1>

        <p className="mt-5 text-sm leading-relaxed text-slate-500">
          Es posible que haya sido vendida, alquilada o retirada de nuestro
          catálogo. Te invitamos a explorar las demás propiedades disponibles.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/propiedades"
            className="flex items-center gap-2 rounded-lg bg-brand-primary px-5 py-3.5 text-sm font-semibold text-white"
          >
            <Search size={17} />
            Buscar propiedades
          </Link>

          <Link
            href="/"
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-brand-primary"
          >
            <ArrowLeft size={17} />
            Volver al inicio
          </Link>
        </div>
      </div>
    </section>
  );
}
