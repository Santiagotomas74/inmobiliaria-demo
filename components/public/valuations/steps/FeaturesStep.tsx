"use client";

import {
  Ruler,
  Armchair,
  BedDouble,
  Bath,
  Car,
  Minus,
  Plus,
  Info,
  type LucideIcon,
} from "lucide-react";

import type { PropertyCondition } from "@/types/property";

import {
  PROPERTY_CONDITION_OPTIONS,
  inputClass,
  labelClass,
  errorClass,
  type ValuationStepProps,
} from "../valuationUtils";

/* ========================================= */
/* CONTADORES                                */
/* ========================================= */

type CounterField = "rooms" | "bedrooms" | "bathrooms" | "garages";

const COUNTERS: {
  field: CounterField;
  label: string;
  icon: LucideIcon;
}[] = [
  {
    field: "rooms",
    label: "Ambientes",
    icon: Armchair,
  },
  {
    field: "bedrooms",
    label: "Dormitorios",
    icon: BedDouble,
  },
  {
    field: "bathrooms",
    label: "Baños",
    icon: Bath,
  },
  {
    field: "garages",
    label: "Cocheras",
    icon: Car,
  },
];

/* ========================================= */
/* COMPONENTE                                */
/* ========================================= */

export default function FeaturesStep({
  data,
  errors,
  disabled = false,
  onChange,
}: ValuationStepProps) {
  const isLand = data.propertyType === "terreno";

  return (
    <div className="space-y-7">
      {/* ENCABEZADO */}

      <div>
        <h3 className="text-xl font-bold text-brand-primary sm:text-2xl">
          Características del inmueble
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          Brindanos información sobre las dimensiones y características de tu
          propiedad.
        </p>
      </div>

      {/* INFORMACIÓN */}

      <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm leading-relaxed text-blue-800">
        <Info size={20} className="mt-0.5 shrink-0" />

        <p>
          Si desconocés alguna característica, podés dejar el campo vacío o en
          cero. Nuestro equipo podrá completar la información durante la
          evaluación.
        </p>
      </div>

      {/* SUPERFICIES */}

      <div>
        <div className="mb-4 flex items-center gap-2 text-brand-primary">
          <Ruler size={21} />

          <h4 className="font-bold">Superficies</h4>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {/* SUPERFICIE TOTAL */}

          <div>
            <label htmlFor="valuation-surface-total" className={labelClass}>
              Superficie total
            </label>

            <div className="relative">
              <input
                id="valuation-surface-total"
                type="number"
                min={0}
                max={100000000}
                step="any"
                value={data.surfaceTotal || ""}
                disabled={disabled}
                placeholder="0"
                aria-invalid={Boolean(errors.surfaceTotal)}
                onChange={(event) =>
                  onChange("surfaceTotal", Number(event.target.value))
                }
                className={`${inputClass} pr-12`}
              />

              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                m²
              </span>
            </div>

            {errors.surfaceTotal && (
              <p className={errorClass}>{errors.surfaceTotal}</p>
            )}
          </div>

          {/* SUPERFICIE CUBIERTA */}

          <div>
            <label htmlFor="valuation-surface-covered" className={labelClass}>
              Superficie cubierta
            </label>

            <div className="relative">
              <input
                id="valuation-surface-covered"
                type="number"
                min={0}
                max={100000000}
                step="any"
                value={data.surfaceCovered || ""}
                disabled={disabled}
                placeholder="0"
                aria-invalid={Boolean(errors.surfaceCovered)}
                onChange={(event) =>
                  onChange("surfaceCovered", Number(event.target.value))
                }
                className={`${inputClass} pr-12`}
              />

              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                m²
              </span>
            </div>

            {errors.surfaceCovered && (
              <p className={errorClass}>{errors.surfaceCovered}</p>
            )}
          </div>
        </div>
      </div>

      {/* DISTRIBUCIÓN */}

      {!isLand && (
        <div className="border-t border-slate-100 pt-6">
          <h4 className="mb-4 font-bold text-brand-primary">
            Distribución del inmueble
          </h4>

          <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
            {COUNTERS.map((counter) => {
              const Icon = counter.icon;

              const value = data[counter.field];

              return (
                <div key={counter.field} className="p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                        <Icon size={21} />
                      </div>

                      <span className="text-sm font-medium text-slate-700">
                        {counter.label}
                      </span>
                    </div>

                    {/* CONTADOR */}

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={disabled || value <= 0}
                        aria-label={`Disminuir ${counter.label}`}
                        onClick={() =>
                          onChange(counter.field, Math.max(0, value - 1))
                        }
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-30"
                      >
                        <Minus size={17} />
                      </button>

                      <input
                        type="number"
                        min={0}
                        max={1000}
                        step={1}
                        disabled={disabled}
                        aria-label={counter.label}
                        value={value}
                        onChange={(event) => {
                          const number = Number(event.target.value);

                          onChange(
                            counter.field,
                            Math.min(1000, Math.max(0, Math.trunc(number))),
                          );
                        }}
                        className="w-12 rounded-lg border border-transparent py-2 text-center text-sm font-bold text-brand-primary outline-none focus:border-slate-200 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                      />

                      <button
                        type="button"
                        disabled={disabled || value >= 1000}
                        aria-label={`Aumentar ${counter.label}`}
                        onClick={() =>
                          onChange(counter.field, Math.min(1000, value + 1))
                        }
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-30"
                      >
                        <Plus size={17} />
                      </button>
                    </div>
                  </div>

                  {errors[counter.field] && (
                    <p className={errorClass}>{errors[counter.field]}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ANTIGÜEDAD Y ESTADO */}

      {!isLand && (
        <div className="grid gap-5 border-t border-slate-100 pt-6 sm:grid-cols-2">
          <div>
            <label htmlFor="valuation-age" className={labelClass}>
              Antigüedad (años)
            </label>

            <input
              id="valuation-age"
              type="number"
              min={0}
              max={500}
              step={1}
              value={data.age || ""}
              disabled={disabled}
              placeholder="0"
              aria-invalid={Boolean(errors.age)}
              onChange={(event) => onChange("age", Number(event.target.value))}
              className={inputClass}
            />

            {errors.age && <p className={errorClass}>{errors.age}</p>}
          </div>

          <div>
            <label htmlFor="valuation-condition" className={labelClass}>
              Estado del inmueble
            </label>

            <select
              id="valuation-condition"
              value={data.condition}
              disabled={disabled}
              onChange={(event) =>
                onChange("condition", event.target.value as PropertyCondition)
              }
              className={inputClass}
            >
              {PROPERTY_CONDITION_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            {errors.condition && (
              <p className={errorClass}>{errors.condition}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
