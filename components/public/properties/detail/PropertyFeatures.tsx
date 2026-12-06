import {
  BedDouble,
  Bath,
  CarFront,
  Ruler,
  LayoutGrid,
  Layers,
  CalendarDays,
  CheckCircle2,
  type LucideIcon,
} from "lucide-react";

import type { PublicProperty } from "@/types/publicProperty";

import { formatSurface } from "../propertyUtils";

type Props = {
  property: PublicProperty;
};

const CONDITION_LABELS: Record<string, string> = {
  a_estrenar: "A estrenar",

  excelente: "Excelente",

  muy_bueno: "Muy bueno",

  bueno: "Bueno",

  regular: "Regular",

  a_refaccionar: "A refaccionar",
};

function formatLabel(value: string) {
  const text = value.replace(/_/g, " ");

  return text.charAt(0).toUpperCase() + text.slice(1);
}

/* ========================================= */
/* CARACTERÍSTICAS PRINCIPALES               */
/* ========================================= */

export default function PropertyFeatures({ property }: Props) {
  const features: {
    icon: LucideIcon;

    label: string;

    value: string | number;

    visible: boolean;
  }[] = [
    {
      icon: LayoutGrid,

      label: "Ambientes",

      value: property.rooms,

      visible: property.rooms > 0,
    },
    {
      icon: BedDouble,

      label: "Dormitorios",

      value: property.bedrooms,

      visible: property.bedrooms > 0,
    },
    {
      icon: Bath,

      label: "Baños",

      value: property.bathrooms,

      visible: property.bathrooms > 0,
    },
    {
      icon: CarFront,

      label: "Cocheras",

      value: property.garages,

      visible: property.garages > 0,
    },
    {
      icon: Ruler,

      label: "Superficie total",

      value: formatSurface(property.surfaceTotal),

      visible: property.surfaceTotal > 0,
    },
    {
      icon: Ruler,

      label: "Superficie cubierta",

      value: formatSurface(property.surfaceCovered),

      visible: property.surfaceCovered > 0,
    },
    {
      icon: Ruler,

      label: "Superficie descubierta",

      value: formatSurface(property.surfaceUncovered),

      visible: property.surfaceUncovered > 0,
    },
    {
      icon: Layers,

      label: "Plantas",

      value: property.floors,

      visible: property.floors > 0,
    },
    {
      icon: CalendarDays,

      label: "Antigüedad",

      value: `${property.age} años`,

      visible: property.age > 0,
    },
    {
      icon: CheckCircle2,

      label: "Estado",

      value:
        CONDITION_LABELS[property.condition] ||
        formatLabel(property.condition || ""),

      visible: Boolean(property.condition),
    },
  ].filter((feature) => feature.visible);

  return (
    <div className="space-y-10">
      {/* CARACTERÍSTICAS */}

      {features.length > 0 && (
        <section>
          <h2 className="mb-6 text-xl font-bold text-brand-primary sm:text-2xl">
            Características de la propiedad
          </h2>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.label}
                  className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-3 py-5 text-center"
                >
                  <Icon
                    size={25}
                    strokeWidth={1.5}
                    className="text-brand-secondary"
                  />

                  <span className="mt-3 text-base font-bold text-brand-primary">
                    {feature.value}
                  </span>

                  <span className="mt-1 text-[11px] text-slate-500">
                    {feature.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* AMENITIES */}

      {property.amenities.length > 0 && (
        <section>
          <h2 className="mb-5 text-xl font-bold text-brand-primary sm:text-2xl">
            Comodidades y amenities
          </h2>

          <div className="grid gap-3 sm:grid-cols-2">
            {property.amenities.map((amenity) => (
              <div
                key={amenity}
                className="flex items-center gap-3 rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-700"
              >
                <CheckCircle2 size={18} className="shrink-0 text-emerald-600" />

                {formatLabel(amenity)}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* SERVICIOS */}

      {property.services.length > 0 && (
        <section>
          <h2 className="mb-5 text-xl font-bold text-brand-primary sm:text-2xl">
            Servicios
          </h2>

          <div className="grid gap-3 sm:grid-cols-2">
            {property.services.map((service) => (
              <div
                key={service}
                className="flex items-center gap-3 rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-700"
              >
                <CheckCircle2 size={18} className="shrink-0 text-emerald-600" />

                {formatLabel(service)}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
