"use client";

import {
  BedDouble,
  Bath,
  CarFront,
  House,
  Ruler,
  CalendarDays,
  Layers,
} from "lucide-react";

import type { StepProps, PropertyFormData } from "./formTypes";

import { inputClass, labelClass } from "./formStyles";

const fields = [
  {
    key: "rooms",
    label: "Ambientes",
    icon: House,
  },
  {
    key: "bedrooms",
    label: "Dormitorios",
    icon: BedDouble,
  },
  {
    key: "bathrooms",
    label: "Baños",
    icon: Bath,
  },
  {
    key: "garages",
    label: "Cocheras",
    icon: CarFront,
  },
  {
    key: "surfaceTotal",
    label: "Superficie total (m²)",
    icon: Ruler,
  },
  {
    key: "surfaceCovered",
    label: "Superficie cubierta (m²)",
    icon: Ruler,
  },
  {
    key: "surfaceUncovered",
    label: "Superficie descubierta (m²)",
    icon: Ruler,
  },
  {
    key: "age",
    label: "Antigüedad (años)",
    icon: CalendarDays,
  },
  {
    key: "floors",
    label: "Cantidad de plantas",
    icon: Layers,
  },
] as const;

export default function FeaturesStep({ data, onChange }: StepProps) {
  return (
    <div className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {fields.map((field) => {
          const Icon = field.icon;

          return (
            <label key={field.key}>
              <span className={`${labelClass} flex items-center gap-2`}>
                <Icon size={16} className="text-slate-500" />

                {field.label}
              </span>

              <input
                type="number"
                min={0}
                step={field.key.startsWith("surface") ? "0.01" : "1"}
                value={data[field.key]}
                onChange={(event) =>
                  onChange({
                    [field.key]: Math.max(0, Number(event.target.value)),
                  })
                }
                className={inputClass}
              />
            </label>
          );
        })}
      </div>

      <div className="border-t border-slate-200 pt-5">
        <label className="block max-w-md">
          <span className={labelClass}>Estado de conservación</span>

          <select
            value={data.condition}
            onChange={(event) =>
              onChange({
                condition: event.target.value as PropertyFormData["condition"],
              })
            }
            className={inputClass}
          >
            <option value="a_estrenar">A estrenar</option>
            <option value="excelente">Excelente</option>
            <option value="muy_bueno">Muy bueno</option>
            <option value="bueno">Bueno</option>
            <option value="regular">Regular</option>
            <option value="a_refaccionar">A refaccionar</option>
          </select>
        </label>
      </div>

      <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
        Completá únicamente las características que correspondan al tipo de
        propiedad seleccionado.
      </p>
    </div>
  );
}
