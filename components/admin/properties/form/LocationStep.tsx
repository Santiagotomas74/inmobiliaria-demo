"use client";

import { MapPin, ShieldCheck } from "lucide-react";

import LocationPicker from "@/components/admin/map/LocationPicker";

import type { StepProps } from "./formTypes";

import { inputClass, labelClass } from "./formStyles";

export default function LocationStep({ data, onChange }: StepProps) {
  return (
    <div className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="sm:col-span-2">
          <span className={labelClass}>Dirección *</span>

          <input
            type="text"
            value={data.address}
            onChange={(event) =>
              onChange({
                address: event.target.value,
              })
            }
            placeholder="Ej. Av. Presidente Perón 1500"
            className={inputClass}
          />
        </label>

        <label>
          <span className={labelClass}>Localidad *</span>

          <input
            type="text"
            value={data.city}
            onChange={(event) => onChange({ city: event.target.value })}
            className={inputClass}
          />
        </label>

        <label>
          <span className={labelClass}>Provincia *</span>

          <input
            type="text"
            value={data.province}
            onChange={(event) =>
              onChange({
                province: event.target.value,
              })
            }
            className={inputClass}
          />
        </label>

        <label>
          <span className={labelClass}>Barrio</span>

          <input
            type="text"
            value={data.neighborhood}
            onChange={(event) =>
              onChange({
                neighborhood: event.target.value,
              })
            }
            placeholder="Ej. Barrio Parque"
            className={inputClass}
          />
        </label>

        <label>
          <span className={labelClass}>Código postal</span>

          <input
            type="text"
            value={data.postalCode}
            onChange={(event) =>
              onChange({
                postalCode: event.target.value,
              })
            }
            placeholder="1663"
            className={inputClass}
          />
        </label>
      </div>

      {/* UBICACIÓN REAL */}

      <div className="border-t border-slate-200 pt-5">
        <LocationPicker
          value={data.coordinates}
          onChange={(coordinates) => onChange({ coordinates })}
        />
      </div>

      {/* PRIVACIDAD */}

      <div className="rounded-xl border border-slate-200 p-5">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
          <ShieldCheck size={19} className="text-blue-600" />
          Privacidad de la ubicación
        </h3>

        <p className="mt-2 text-xs text-slate-500">
          Elegí cómo se mostrará la propiedad en el mapa público de la
          inmobiliaria.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() =>
              onChange({
                showExactLocation: true,
              })
            }
            className={`
              rounded-xl border p-4 text-left
              ${
                data.showExactLocation
                  ? "border-blue-500 bg-blue-50"
                  : "border-slate-200 hover:bg-slate-50"
              }
            `}
          >
            <MapPin size={20} className="text-blue-600" />

            <p className="mt-2 text-sm font-semibold text-slate-800">
              Ubicación exacta
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Mostrar dirección y coordenadas reales.
            </p>
          </button>

          <button
            type="button"
            onClick={() =>
              onChange({
                showExactLocation: false,
              })
            }
            className={`
              rounded-xl border p-4 text-left
              ${
                !data.showExactLocation
                  ? "border-blue-500 bg-blue-50"
                  : "border-slate-200 hover:bg-slate-50"
              }
            `}
          >
            <ShieldCheck size={20} className="text-blue-600" />

            <p className="mt-2 text-sm font-semibold text-slate-800">
              Ubicación aproximada
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Mostrar solamente un punto de referencia.
            </p>
          </button>
        </div>
      </div>

      {/* UBICACIÓN PÚBLICA */}

      {!data.showExactLocation && (
        <div className="space-y-3 rounded-xl border border-blue-200 bg-blue-50/40 p-4">
          <p className="text-sm font-semibold text-blue-800">
            Seleccioná la ubicación pública aproximada
          </p>

          <p className="text-xs text-blue-700">
            Este punto debe ser diferente de la ubicación real. Podés
            seleccionar una plaza, esquina o referencia cercana.
          </p>

          <LocationPicker
            value={data.publicCoordinates}
            onChange={(publicCoordinates) => onChange({ publicCoordinates })}
          />
        </div>
      )}
    </div>
  );
}
