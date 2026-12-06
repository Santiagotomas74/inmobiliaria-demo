import { Suspense } from "react";

import type { Metadata } from "next";

import PropertyCatalog from "@/components/public/properties/PropertyCatalog";

export const metadata: Metadata = {
  title: "Propiedades",

  description: "Explorá nuestro catálogo de propiedades en venta y alquiler.",
};

function CatalogLoading() {
  return (
    <div className="flex min-h-[65vh] items-center justify-center bg-slate-50">
      <div className="flex flex-col items-center gap-4">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-brand-primary" />

        <p className="text-sm text-slate-500">Cargando catálogo...</p>
      </div>
    </div>
  );
}

export default function PropertiesPage() {
  return (
    <Suspense fallback={<CatalogLoading />}>
      <PropertyCatalog />
    </Suspense>
  );
}
