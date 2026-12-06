import { Building2 } from "lucide-react";

import type { InstitutionalData } from "@/types/institutional";

type Props = {
  data: InstitutionalData["history"];
  businessName: string;
};

export default function InstitutionalHistory({ data, businessName }: Props) {
  return (
    <section
      id="nuestra-historia"
      className="scroll-mt-28 bg-white py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          {/* TEXTO */}

          <div className="min-w-0">
            <div className="mb-4 flex items-center gap-3">
              <span className="h-0.5 w-9 bg-brand-accent" />

              <span className="text-xs font-semibold uppercase tracking-widest text-brand-secondary">
                Nuestra historia
              </span>
            </div>

            <h2 className="break-words text-3xl font-bold leading-tight text-brand-primary sm:text-4xl">
              {data.title || "Quiénes somos"}
            </h2>

            <div className="mt-6 whitespace-pre-line break-words text-base leading-8 text-slate-600">
              {data.description}
            </div>
          </div>

          {/* IMAGEN */}

          <div className="relative">
            <div className="absolute -bottom-3 -right-3 hidden h-3/4 w-3/4 rounded-3xl bg-brand-accent/20 sm:block" />

            <div className="relative overflow-hidden rounded-3xl bg-slate-100">
              {data.image.url ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={data.image.url}
                  alt={`Historia de ${businessName}`}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
              ) : (
                <div className="flex aspect-[4/3] flex-col items-center justify-center gap-5 bg-brand-primary/5 p-8">
                  <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-white text-brand-primary shadow-sm">
                    <Building2 size={48} strokeWidth={1.4} />
                  </div>

                  <p className="text-center text-lg font-semibold text-brand-primary">
                    {businessName}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
