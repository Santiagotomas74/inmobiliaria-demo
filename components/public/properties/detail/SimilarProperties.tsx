import { Suspense } from "react";

import Link from "next/link";

import { connection } from "next/server";

import { ArrowRight } from "lucide-react";

import type { PublicProperty } from "@/types/publicProperty";

import { getSimilarProperties } from "@/lib/public/getSimilarProperties";

import PropertyGrid from "../PropertyGrid";

type Props = {
  property: PublicProperty;
};

/* ========================================= */
/* CONTENIDO DINÁMICO                        */
/* ========================================= */

async function SimilarContent({ property }: Props) {
  await connection();

  const properties = await getSimilarProperties(property);

  if (properties.length === 0) {
    return null;
  }

  return (
    <section className="border-t border-slate-200 bg-slate-50 py-14 lg:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 xl:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-secondary">
              Seguí explorando
            </p>

            <h2 className="mt-3 text-2xl font-bold text-brand-primary sm:text-3xl">
              Propiedades similares
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Otras propiedades que podrían interesarte.
            </p>
          </div>

          <Link
            href={`/propiedades?operation=${property.operation}&type=${property.type}`}
            className="flex items-center gap-2 text-sm font-semibold text-brand-secondary hover:underline"
          >
            Ver más propiedades
            <ArrowRight size={17} />
          </Link>
        </div>

        <PropertyGrid properties={properties} />
      </div>
    </section>
  );
}

/* ========================================= */
/* COMPONENTE PRINCIPAL                      */
/* ========================================= */

export default function SimilarProperties({ property }: Props) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto grid max-w-7xl gap-6 px-6 py-12 sm:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-72 animate-pulse rounded-2xl bg-slate-100"
            />
          ))}
        </div>
      }
    >
      <SimilarContent property={property} />
    </Suspense>
  );
}
