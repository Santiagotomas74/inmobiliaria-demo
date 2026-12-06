import { Suspense } from "react";

import type { Metadata } from "next";

import { connection } from "next/server";

import { getPublicSettings } from "@/lib/public/getPublicSettings";

import { getPublicInstitutional } from "@/lib/public/getPublicInstitutional";

import InstitutionalView from "@/components/public/institutional/InstitutionalView";

/* ========================================= */
/* METADATA                                  */
/* ========================================= */

export const metadata: Metadata = {
  title: "Nosotros",

  description:
    "Conocé nuestra inmobiliaria, nuestra historia, valores, servicios y canales de atención.",
};

/* ========================================= */
/* SKELETON                                  */
/* ========================================= */

function InstitutionalSkeleton() {
  return (
    <div
      className="animate-pulse"
      aria-label="Cargando contenido institucional"
    >
      {/* PORTADA */}

      <div className="flex min-h-[420px] items-center bg-slate-200 sm:min-h-[500px]">
        <div className="mx-auto w-full max-w-7xl space-y-5 px-5 sm:px-8 lg:px-12">
          <div className="h-4 w-48 rounded bg-slate-300" />

          <div className="h-12 w-full max-w-xl rounded-lg bg-slate-300" />

          <div className="h-12 w-full max-w-md rounded-lg bg-slate-300" />

          <div className="h-5 w-full max-w-lg rounded bg-slate-300" />

          <div className="flex gap-3">
            <div className="h-12 w-40 rounded-xl bg-slate-300" />

            <div className="h-12 w-40 rounded-xl bg-slate-300" />
          </div>
        </div>
      </div>

      {/* HISTORIA */}

      <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:px-12">
        <div className="space-y-4">
          <div className="h-4 w-32 rounded bg-slate-200" />

          <div className="h-10 w-3/4 rounded bg-slate-200" />

          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-4 w-full rounded bg-slate-200" />
          ))}
        </div>

        <div className="aspect-[4/3] rounded-3xl bg-slate-200" />
      </div>
    </div>
  );
}

/* ========================================= */
/* CONTENIDO DINÁMICO                        */
/* ========================================= */

async function InstitutionalContent() {
  await connection();

  const [institutional, settings] = await Promise.all([
    getPublicInstitutional(),
    getPublicSettings(),
  ]);

  return (
    <InstitutionalView institutional={institutional} settings={settings} />
  );
}

/* ========================================= */
/* PÁGINA                                    */
/* ========================================= */

export default function NosotrosPage() {
  return (
    <Suspense fallback={<InstitutionalSkeleton />}>
      <InstitutionalContent />
    </Suspense>
  );
}
