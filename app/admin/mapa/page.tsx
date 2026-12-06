import Link from "next/link";

import { MapPinned, Plus, LayoutList } from "lucide-react";

import PropertiesMapView from "@/components/admin/map/PropertiesMapView";

export default function AdminMapPage() {
  return (
    <div className="space-y-6">
      {/* ========================================= */}
      {/* ENCABEZADO                                */}
      {/* ========================================= */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-blue-600">
            <MapPinned size={25} />
          </div>

          <div>
            <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
              Mapa de propiedades
            </h1>

            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              Visualizá y gestioná la distribución geográfica de tus
              propiedades.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/admin/propiedades"
            className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50"
          >
            <LayoutList size={16} />
            Ver listado
          </Link>

          <Link
            href="/admin/propiedades/nueva"
            className="flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
          >
            <Plus size={17} />
            Nueva propiedad
          </Link>
        </div>
      </div>

      {/* ========================================= */}
      {/* MAPA Y FILTROS                            */}
      {/* ========================================= */}

      <PropertiesMapView />
    </div>
  );
}
