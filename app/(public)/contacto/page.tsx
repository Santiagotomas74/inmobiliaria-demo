import { Suspense } from "react";

import type { Metadata } from "next";

import { connection } from "next/server";

import { getPublicProperty } from "@/lib/public/getPublicProperty";

import type {
  ContactRelatedProperty,
  PublicContactType,
} from "@/types/publicContact";

import ContactView from "@/components/public/contact/ContactView";

/* ========================================= */
/* METADATA                                  */
/* ========================================= */

export const metadata: Metadata = {
  title: "Contacto",

  description:
    "Contactanos para recibir información sobre nuestras propiedades, servicios inmobiliarios o coordinar una visita.",
};

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

type Props = {
  searchParams: Promise<{
    propertyId?: string | string[];
    type?: string | string[];
  }>;
};

/* ========================================= */
/* SKELETON                                  */
/* ========================================= */

function ContactSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="flex min-h-[320px] flex-col items-center justify-center gap-5 bg-slate-200">
        <div className="h-16 w-16 rounded-2xl bg-slate-300" />

        <div className="h-12 w-64 rounded-xl bg-slate-300" />

        <div className="h-5 w-72 rounded bg-slate-300" />
      </div>

      <div className="mx-auto grid max-w-7xl gap-7 px-5 py-16 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6 rounded-3xl border border-slate-200 p-8">
          <div className="h-8 w-56 rounded bg-slate-200" />

          {Array.from({
            length: 4,
          }).map((_, index) => (
            <div key={index} className="space-y-2">
              <div className="h-4 w-28 rounded bg-slate-200" />

              <div className="h-12 w-full rounded-xl bg-slate-100" />
            </div>
          ))}

          <div className="h-32 rounded-xl bg-slate-100" />

          <div className="h-12 rounded-xl bg-slate-200" />
        </div>

        <div className="h-80 rounded-3xl bg-slate-100" />
      </div>
    </div>
  );
}

/* ========================================= */
/* CONTENIDO DINÁMICO                        */
/* ========================================= */

async function ContactContent({ searchParams }: Props) {
  await connection();

  const params = await searchParams;

  const propertyId =
    typeof params.propertyId === "string" ? params.propertyId : "";

  const requestedType = typeof params.type === "string" ? params.type : "";

  let initialProperty: ContactRelatedProperty | null = null;

  let initialType: PublicContactType =
    requestedType === "visita"
      ? "visita"
      : requestedType === "propiedad"
        ? "propiedad"
        : "general";

  let propertyUnavailable = false;

  /* ======================================= */
  /* OBTENER PROPIEDAD                       */
  /* ======================================= */

  if (propertyId) {
    const validId = /^[a-f\d]{24}$/i.test(propertyId);

    const property = validId ? await getPublicProperty(propertyId) : null;

    if (property) {
      initialProperty = {
        _id: property._id,

        title: property.title,

        mainImage: property.mainImage || property.images?.[0]?.url || "",

        city: property.city,

        province: property.province,
      };

      initialType = requestedType === "visita" ? "visita" : "propiedad";
    } else {
      propertyUnavailable = true;

      initialType = "general";
    }
  }

  return (
    <ContactView
      initialProperty={initialProperty}
      initialType={initialType}
      propertyUnavailable={propertyUnavailable}
    />
  );
}

/* ========================================= */
/* PÁGINA                                    */
/* ========================================= */

export default function ContactPage(props: Props) {
  return (
    <Suspense fallback={<ContactSkeleton />}>
      <ContactContent {...props} />
    </Suspense>
  );
}
