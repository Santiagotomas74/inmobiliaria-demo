import { Suspense } from "react";

import Link from "next/link";

import { connection } from "next/server";

import { ArrowRight, House } from "lucide-react";

import { getFeaturedProperties } from "@/lib/public/getFeaturedProperties";

import PropertyGrid from "../properties/PropertyGrid";

/* ========================================= */
/* SKELETON                                  */
/* ========================================= */

function FeaturedSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({
        length: 3,
      }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
        >
          <div className="aspect-[16/11] animate-pulse bg-slate-200" />

          <div className="space-y-4 p-5">
            <div className="h-3 w-20 animate-pulse rounded bg-slate-200" />

            <div className="h-7 w-36 animate-pulse rounded bg-slate-200" />

            <div className="h-4 w-3/4 animate-pulse rounded bg-slate-100" />

            <div className="h-4 w-1/2 animate-pulse rounded bg-slate-100" />

            <div className="h-12 animate-pulse rounded-lg bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ========================================= */
/* CONTENIDO DINÁMICO                        */
/* ========================================= */

async function FeaturedContent() {
  await connection();

  const properties = await getFeaturedProperties(6);

  if (properties.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center">
        <House size={42} strokeWidth={1.4} className="text-slate-300" />

        <h3 className="mt-4 font-semibold text-slate-700">
          Próximamente, nuevas propiedades
        </h3>

        <p className="mt-2 text-sm text-slate-500">
          Mientras tanto, explorá nuestro catálogo completo.
        </p>

        <Link
          href="/propiedades"
          className="mt-5 text-sm font-semibold text-brand-secondary hover:underline"
        >
          Ver todas las propiedades
        </Link>
      </div>
    );
  }

  return <PropertyGrid properties={properties} />;
}

/* ========================================= */
/* SECCIÓN PRINCIPAL                         */
/* ========================================= */

export default function FeaturedProperties() {
  return (
    <section className="bg-slate-50 py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 xl:px-8">
        {/* ENCABEZADO */}

        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-secondary">
              Selección especial
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-brand-primary sm:text-4xl">
              Propiedades destacadas
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-500 sm:text-base">
              Descubrí una selección de propiedades elegidas especialmente para
              vos.
            </p>
          </div>

          <Link
            href="/propiedades"
            className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-brand-secondary hover:underline"
          >
            Ver todas las propiedades
            <ArrowRight size={18} />
          </Link>
        </div>

        {/* PROPIEDADES */}

        <Suspense fallback={<FeaturedSkeleton />}>
          <FeaturedContent />
        </Suspense>

        {/* ACCIÓN INFERIOR */}

        <div className="mt-10 text-center">
          <Link
            href="/propiedades"
            className="inline-flex items-center gap-3 rounded-lg border border-brand-primary px-7 py-3.5 text-sm font-semibold text-brand-primary transition-colors hover:bg-brand-primary hover:text-white"
          >
            Explorar catálogo completo
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
}
