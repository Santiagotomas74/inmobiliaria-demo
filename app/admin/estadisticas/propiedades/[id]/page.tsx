import { Suspense } from "react";

import type { Metadata } from "next";

import { notFound } from "next/navigation";

import PropertyAnalyticsView from "@/components/admin/analytics/PropertyAnalyticsView";

/* ========================================= */
/* METADATOS                                 */
/* ========================================= */

export const metadata: Metadata = {
  title: "Estadísticas de propiedad",

  description: "Análisis individual del rendimiento de una propiedad.",
};

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

type Props = {
  params: Promise<{
    id: string;
  }>;
};

/* ========================================= */
/* CONTENIDO                                 */
/* ========================================= */

async function PropertyAnalyticsContent({ params }: Props) {
  const { id } = await params;

  if (!/^[a-fA-F0-9]{24}$/.test(id)) {
    notFound();
  }

  const propertyId = id.toLowerCase();

  return <PropertyAnalyticsView key={propertyId} propertyId={propertyId} />;
}

/* ========================================= */
/* ESTADO DE CARGA                           */
/* ========================================= */

function PropertyAnalyticsLoading() {
  return (
    <div className="mx-auto max-w-[1600px] space-y-5">
      <div className="h-5 w-40 animate-pulse rounded bg-slate-200" />

      <div className="h-16 animate-pulse rounded-xl bg-slate-200" />

      <div className="h-36 animate-pulse rounded-xl border border-slate-200 bg-white" />

      <div className="h-20 animate-pulse rounded-xl border border-slate-200 bg-white" />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 9 }).map((_, index) => (
          <div
            key={index}
            className="h-40 animate-pulse rounded-xl border border-slate-200 bg-white"
          />
        ))}
      </div>
    </div>
  );
}

/* ========================================= */
/* PÁGINA PRINCIPAL                          */
/* ========================================= */

export default function PropertyAnalyticsPage({ params }: Props) {
  return (
    <Suspense fallback={<PropertyAnalyticsLoading />}>
      <PropertyAnalyticsContent params={params} />
    </Suspense>
  );
}
