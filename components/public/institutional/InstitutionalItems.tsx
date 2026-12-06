import { CheckCircle } from "lucide-react";

import type { InstitutionalItem } from "@/types/institutional";

import { INSTITUTIONAL_ICON_MAP } from "@/components/shared/institutional/institutionalIcons";

type Props = {
  items: InstitutionalItem[];
  type: "values" | "services";
};

export default function InstitutionalItems({ items, type }: Props) {
  const isValues = type === "values";

  /* ========================================= */
  /* FILTRAR ELEMENTOS VISIBLES                */
  /* ========================================= */

  const visibleItems = items.filter((item) => item.active);

  if (visibleItems.length === 0) {
    return null;
  }

  /* ========================================= */
  /* COLUMNAS                                  */
  /* ========================================= */

  const gridClass =
    visibleItems.length === 1
      ? "mx-auto max-w-xl"
      : visibleItems.length === 2
        ? "mx-auto max-w-4xl sm:grid-cols-2"
        : "sm:grid-cols-2 lg:grid-cols-3";

  return (
    <section
      id={isValues ? "nuestros-valores" : "nuestros-servicios"}
      className={`scroll-mt-28 py-16 sm:py-20 lg:py-24 ${
        isValues ? "bg-white" : "border-y border-slate-100 bg-slate-50"
      }`}
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* ENCABEZADO */}

        <div className="mx-auto mb-12 max-w-2xl text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-brand-secondary">
            {isValues ? "Lo que nos representa" : "Soluciones inmobiliarias"}
          </span>

          <h2 className="mt-3 text-3xl font-bold text-brand-primary sm:text-4xl">
            {isValues ? "Nuestros valores" : "Nuestros servicios"}
          </h2>

          <span className="mx-auto mt-5 block h-1 w-14 rounded-full bg-brand-accent" />
        </div>

        {/* ELEMENTOS */}

        <div className={`grid gap-5 ${gridClass}`}>
          {visibleItems.map((item) => {
            const Icon = INSTITUTIONAL_ICON_MAP[item.icon] || CheckCircle;

            return (
              <article
                key={item.id}
                className={`
                  group flex flex-col rounded-2xl
                  border border-slate-200 bg-white p-7
                  transition-all duration-300
                  hover:-translate-y-1
                  hover:border-brand-primary/30
                  hover:shadow-lg
                  ${isValues ? "items-center text-center" : ""}
                `}
              >
                {/* ICONO */}

                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-brand-primary/5 text-brand-primary transition-colors group-hover:bg-brand-primary group-hover:text-white">
                  <Icon size={29} strokeWidth={1.7} />
                </div>

                {/* CONTENIDO */}

                <h3 className="mt-6 break-words text-xl font-bold text-brand-primary">
                  {item.title}
                </h3>

                <p className="mt-3 whitespace-pre-line break-words text-sm leading-7 text-slate-600 sm:text-base">
                  {item.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
