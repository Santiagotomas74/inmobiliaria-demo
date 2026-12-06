import { Suspense } from "react";

import type { Metadata } from "next";

import PublicMapView from "@/components/public/map/PublicMapView";

export const metadata: Metadata = {
  title: "Mapa de propiedades",

  description:
    "Explorá las propiedades disponibles en venta y alquiler desde nuestro mapa interactivo.",
};

/* ========================================= */
/* ESTADO DE CARGA                           */
/* ========================================= */

function MapLoading() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-slate-50">
      <div className="flex flex-col items-center gap-4">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-brand-primary" />

        <p className="text-sm text-slate-500">
          Cargando mapa de propiedades...
        </p>
      </div>
    </div>
  );
}

/* ========================================= */
/* PÁGINA                                    */
/* ========================================= */

export default function PublicMapPage() {
  return (
    <Suspense fallback={<MapLoading />}>
      <PublicMapView />
    </Suspense>
  );
}
