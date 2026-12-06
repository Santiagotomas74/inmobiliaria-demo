import Link from "next/link";

import { ArrowLeft, Building2 } from "lucide-react";

import PropertyForm from "@/components/admin/properties/PropertyForm";

export default function NuevaPropiedadPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-5">
      {/* ENCABEZADO */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-blue-600">
            <Building2 size={15} />
            Gestión inmobiliaria
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Nueva propiedad
          </h1>

          <p className="mt-1.5 text-sm text-slate-500">
            Incorporá una nueva propiedad al catálogo de la inmobiliaria.
          </p>
        </div>

        <Link
          href="/admin/propiedades"
          className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-xs font-medium text-slate-600 shadow-sm hover:bg-slate-50"
        >
          <ArrowLeft size={16} />
          Volver a propiedades
        </Link>
      </div>

      {/* FORMULARIO */}

      <PropertyForm />
    </div>
  );
}
