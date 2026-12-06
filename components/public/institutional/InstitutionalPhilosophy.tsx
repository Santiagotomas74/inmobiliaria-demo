import { Target, Eye } from "lucide-react";

import type { InstitutionalData } from "@/types/institutional";

type Props = {
  data: InstitutionalData["philosophy"];
};

export default function InstitutionalPhilosophy({ data }: Props) {
  const items = [
    {
      title: data.missionTitle,
      description: data.missionDescription,
      icon: Target,
    },
    {
      title: data.visionTitle,
      description: data.visionDescription,
      icon: Eye,
    },
  ].filter((item) => item.title.trim() || item.description.trim());

  if (items.length === 0) {
    return null;
  }

  return (
    <section className="border-y border-slate-100 bg-slate-50 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* ENCABEZADO */}

        <div className="mx-auto mb-10 max-w-2xl text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-brand-secondary">
            Nuestra filosofía
          </span>

          <h2 className="mt-3 text-3xl font-bold text-brand-primary sm:text-4xl">
            Lo que nos impulsa
          </h2>
        </div>

        {/* TARJETAS */}

        <div
          className={`grid gap-6 ${
            items.length === 2 ? "md:grid-cols-2" : "mx-auto max-w-3xl"
          }`}
        >
          {items.map((item, index) => {
            const Icon = item.icon;

            return (
              <article
                key={index}
                className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-10"
              >
                <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-full bg-brand-primary/5" />

                <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-primary text-white">
                  <Icon size={29} strokeWidth={1.7} />
                </div>

                <h3 className="mt-6 break-words text-2xl font-bold text-brand-primary">
                  {item.title}
                </h3>

                <p className="mt-4 whitespace-pre-line break-words text-base leading-7 text-slate-600">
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
