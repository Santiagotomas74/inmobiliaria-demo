"use client";

import { MapPin, CheckCircle2, KeyRound, HandCoins } from "lucide-react";

import {
  PROPERTY_TYPE_OPTIONS,
  inputClass,
  labelClass,
  errorClass,
  type ValuationStepProps,
} from "../valuationUtils";

export default function PropertyStep({
  data,
  errors,
  disabled = false,
  onChange,
}: ValuationStepProps) {
  return (
    <div className="space-y-7">
      {/* ENCABEZADO */}

      <div>
        <h3 className="text-xl font-bold text-brand-primary sm:text-2xl">
          Información del inmueble
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          Contanos qué tipo de propiedad querés tasar y dónde se encuentra
          ubicada.
        </p>
      </div>

      {/* TIPO DE PROPIEDAD */}

      <div>
        <label className={labelClass}>Tipo de propiedad *</label>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {PROPERTY_TYPE_OPTIONS.map((option) => {
            const Icon = option.icon;

            const selected = data.propertyType === option.value;

            return (
              <button
                key={option.value}
                type="button"
                disabled={disabled}
                aria-pressed={selected}
                onClick={() => onChange("propertyType", option.value)}
                className={`
                  relative flex min-h-[105px] flex-col
                  items-center justify-center gap-3
                  rounded-xl border p-4 text-center
                  transition-all disabled:opacity-60
                  ${
                    selected
                      ? "border-brand-primary bg-brand-primary/5 ring-1 ring-brand-primary"
                      : "border-slate-200 bg-white hover:border-brand-primary/40 hover:bg-slate-50"
                  }
                `}
              >
                {selected && (
                  <CheckCircle2
                    size={16}
                    className="absolute right-2 top-2 text-brand-primary"
                  />
                )}

                <Icon
                  size={28}
                  strokeWidth={1.7}
                  className={selected ? "text-brand-primary" : "text-slate-400"}
                />

                <span
                  className={`text-xs font-semibold sm:text-sm ${
                    selected ? "text-brand-primary" : "text-slate-600"
                  }`}
                >
                  {option.label}
                </span>
              </button>
            );
          })}
        </div>

        {errors.propertyType && (
          <p className={errorClass}>{errors.propertyType}</p>
        )}
      </div>

      {/* OPERACIÓN */}

      <div>
        <label className={labelClass}>¿Qué operación querés realizar? *</label>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={disabled}
            aria-pressed={data.operation === "venta"}
            onClick={() => onChange("operation", "venta")}
            className={`
              flex items-center justify-center gap-3
              rounded-xl border p-4 text-sm font-semibold
              transition-colors
              ${
                data.operation === "venta"
                  ? "border-brand-primary bg-brand-primary/5 text-brand-primary ring-1 ring-brand-primary"
                  : "border-slate-200 text-slate-600 hover:bg-slate-50"
              }
            `}
          >
            <HandCoins size={22} />
            Venta
          </button>

          <button
            type="button"
            disabled={disabled}
            aria-pressed={data.operation === "alquiler"}
            onClick={() => onChange("operation", "alquiler")}
            className={`
              flex items-center justify-center gap-3
              rounded-xl border p-4 text-sm font-semibold
              transition-colors
              ${
                data.operation === "alquiler"
                  ? "border-brand-primary bg-brand-primary/5 text-brand-primary ring-1 ring-brand-primary"
                  : "border-slate-200 text-slate-600 hover:bg-slate-50"
              }
            `}
          >
            <KeyRound size={22} />
            Alquiler
          </button>
        </div>

        {errors.operation && <p className={errorClass}>{errors.operation}</p>}
      </div>

      {/* UBICACIÓN */}

      <div className="space-y-5 border-t border-slate-100 pt-6">
        <div className="flex items-center gap-2 text-brand-primary">
          <MapPin size={21} />

          <h4 className="font-bold">Ubicación del inmueble</h4>
        </div>

        {/* DIRECCIÓN */}

        <div>
          <label htmlFor="valuation-address" className={labelClass}>
            Dirección *
          </label>

          <input
            id="valuation-address"
            type="text"
            value={data.address}
            disabled={disabled}
            maxLength={250}
            placeholder="Calle y número"
            aria-invalid={Boolean(errors.address)}
            onChange={(event) => onChange("address", event.target.value)}
            className={inputClass}
          />

          {errors.address && <p className={errorClass}>{errors.address}</p>}
        </div>

        {/* LOCALIDAD Y PROVINCIA */}

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="valuation-city" className={labelClass}>
              Localidad *
            </label>

            <input
              id="valuation-city"
              value={data.city}
              disabled={disabled}
              maxLength={120}
              placeholder="Localidad"
              aria-invalid={Boolean(errors.city)}
              onChange={(event) => onChange("city", event.target.value)}
              className={inputClass}
            />

            {errors.city && <p className={errorClass}>{errors.city}</p>}
          </div>

          <div>
            <label htmlFor="valuation-province" className={labelClass}>
              Provincia *
            </label>

            <input
              id="valuation-province"
              value={data.province}
              disabled={disabled}
              maxLength={120}
              placeholder="Provincia"
              aria-invalid={Boolean(errors.province)}
              onChange={(event) => onChange("province", event.target.value)}
              className={inputClass}
            />

            {errors.province && <p className={errorClass}>{errors.province}</p>}
          </div>
        </div>

        {/* BARRIO */}

        <div>
          <label htmlFor="valuation-neighborhood" className={labelClass}>
            Barrio (opcional)
          </label>

          <input
            id="valuation-neighborhood"
            value={data.neighborhood}
            disabled={disabled}
            maxLength={120}
            placeholder="Nombre del barrio"
            onChange={(event) => onChange("neighborhood", event.target.value)}
            className={inputClass}
          />

          {errors.neighborhood && (
            <p className={errorClass}>{errors.neighborhood}</p>
          )}
        </div>
      </div>
    </div>
  );
}
