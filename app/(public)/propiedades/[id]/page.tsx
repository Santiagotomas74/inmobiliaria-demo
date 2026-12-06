import { Suspense } from "react";

import type { Metadata } from "next";

import { connection } from "next/server";

import { notFound } from "next/navigation";

import { getPublicProperty } from "@/lib/public/getPublicProperty";

import { getPropertyMetadata } from "@/lib/public/getPropertyMetadata";

import PropertyDetail from "@/components/public/properties/detail/PropertyDetail";

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

type Props = {
  params: Promise<{
    id: string;
  }>;
};

/* ========================================= */
/* METADATOS                                 */
/* ========================================= */

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;

  return getPropertyMetadata(id);
}

/* ========================================= */
/* CONTENIDO DINÁMICO                        */
/* ========================================= */

async function PropertyContent({ params }: Props) {
  await connection();

  const { id } = await params;

  const property = await getPublicProperty(id);

  if (!property) {
    notFound();
  }

  return <PropertyDetail property={property} />;
}

/* ========================================= */
/* SKELETON                                  */
/* ========================================= */

function PropertyLoading() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse px-5 py-8 sm:px-6">
      <div className="h-4 w-48 rounded bg-slate-100" />

      <div className="mt-8 h-5 w-32 rounded bg-slate-200" />

      <div className="mt-5 h-10 w-3/4 rounded bg-slate-200" />

      <div className="mt-4 h-4 w-1/3 rounded bg-slate-100" />

      <div className="mt-8 h-[300px] rounded-2xl bg-slate-200 lg:h-[480px]" />

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_350px]">
        <div className="space-y-5">
          <div className="h-10 w-48 rounded bg-slate-200" />

          <div className="h-5 w-2/3 rounded bg-slate-100" />

          <div className="h-32 rounded-xl bg-slate-100" />
        </div>

        <div className="h-80 rounded-2xl bg-slate-100" />
      </div>
    </div>
  );
}

/* ========================================= */
/* PÁGINA                                    */
/* ========================================= */

export default function PropertyPage({ params }: Props) {
  return (
    <Suspense fallback={<PropertyLoading />}>
      <PropertyContent params={params} />
    </Suspense>
  );
}
