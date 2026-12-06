import Link from "next/link";

import { SearchX } from "lucide-react";

import type { PublicProperty } from "@/types/publicProperty";

import PropertyCard from "./PropertyCard";

type Props = {
  properties: PublicProperty[];

  emptyTitle?: string;

  emptyDescription?: string;
};

/* ========================================= */
/* GRILLA                                    */
/* ========================================= */

export default function PropertyGrid({
  properties,

  emptyTitle = "No encontramos propiedades",

  emptyDescription = "Probá modificando los filtros de búsqueda.",
}: Props) {
  if (properties.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-100">
          <SearchX size={35} strokeWidth={1.5} className="text-slate-400" />
        </div>

        <h3 className="mt-5 text-lg font-semibold text-slate-800">
          {emptyTitle}
        </h3>

        <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-500">
          {emptyDescription}
        </p>

        <Link
          href="/propiedades"
          className="mt-6 rounded-lg bg-brand-primary px-5 py-3 text-sm font-semibold text-white"
        >
          Explorar propiedades
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {properties.map((property) => (
        <PropertyCard key={property._id} property={property} />
      ))}
    </div>
  );
}
