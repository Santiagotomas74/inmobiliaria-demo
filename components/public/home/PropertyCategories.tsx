import Link from "next/link";

import {
  House,
  Building2,
  Map,
  Store,
  BriefcaseBusiness,
  Warehouse,
  ArrowUpRight,
  type LucideIcon,
} from "lucide-react";

import type { PropertyType } from "@/types/property";

const categories: {
  type: PropertyType;
  title: string;
  icon: LucideIcon;
}[] = [
  {
    type: "casa",
    title: "Casas",
    icon: House,
  },
  {
    type: "departamento",
    title: "Departamentos",
    icon: Building2,
  },
  {
    type: "terreno",
    title: "Terrenos",
    icon: Map,
  },
  {
    type: "local",
    title: "Locales",
    icon: Store,
  },
  {
    type: "oficina",
    title: "Oficinas",
    icon: BriefcaseBusiness,
  },
  {
    type: "galpon",
    title: "Galpones",
    icon: Warehouse,
  },
];

/* ========================================= */
/* CATEGORÍAS                                */
/* ========================================= */

export default function PropertyCategories() {
  return (
    <section className="bg-white py-14 lg:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 xl:px-8">
        <div className="mb-10 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-secondary">
            Explorá nuestras propiedades
          </p>

          <h2 className="mt-3 text-3xl font-bold tracking-tight text-brand-primary sm:text-4xl">
            ¿Qué tipo de propiedad buscás?
          </h2>

          <p className="mt-3 text-sm text-slate-500 sm:text-base">
            Encontrá el espacio que mejor se adapte a tus necesidades.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-4">
          {categories.map((category) => {
            const Icon = category.icon;

            return (
              <Link
                key={category.type}
                href={`/propiedades?type=${category.type}`}
                className="group flex flex-col items-center rounded-2xl border border-slate-200 bg-white px-3 py-7 text-center transition-all duration-300 hover:-translate-y-1 hover:border-brand-secondary/40 hover:shadow-lg"
              >
                <div className="flex h-15 w-15 items-center justify-center rounded-2xl bg-brand-primary/5 text-brand-primary transition-colors group-hover:bg-brand-primary group-hover:text-white">
                  <Icon size={29} strokeWidth={1.6} />
                </div>

                <h3 className="mt-4 text-sm font-semibold text-slate-800">
                  {category.title}
                </h3>

                <ArrowUpRight
                  size={16}
                  className="mt-3 text-slate-400 transition-colors group-hover:text-brand-secondary"
                />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
