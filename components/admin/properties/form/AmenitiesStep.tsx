"use client";

import { useState } from "react";

import { Check, Plus, X, House, Zap } from "lucide-react";

import type { StepProps } from "./formTypes";

import { inputClass } from "./formStyles";

const AMENITIES = [
  "Pileta",
  "Jardín",
  "Patio",
  "Balcón",
  "Terraza",
  "Parrilla",
  "Quincho",
  "Lavadero",
  "Vestidor",
  "Playroom",
  "Escritorio",
  "Aire acondicionado",
  "Calefacción",
  "Ascensor",
  "SUM",
  "Gimnasio",
  "Seguridad 24 horas",
  "Portón automático",
  "Apto mascotas",
  "Apto profesional",
  "Apto crédito",
  "Amoblado",
];

const SERVICES = [
  "Electricidad",
  "Gas natural",
  "Agua corriente",
  "Cloacas",
  "Internet",
  "Fibra óptica",
  "Televisión por cable",
  "Pavimento",
  "Alumbrado público",
];

export default function AmenitiesStep({ data, onChange }: StepProps) {
  const [customAmenity, setCustomAmenity] = useState("");

  const [customService, setCustomService] = useState("");

  function toggle(field: "amenities" | "services", value: string) {
    const current = data[field];

    onChange({
      [field]: current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value],
    });
  }

  function addCustom(field: "amenities" | "services", value: string) {
    const trimmed = value.trim();

    if (!trimmed) return;

    if (
      data[field].some((item) => item.toLowerCase() === trimmed.toLowerCase())
    ) {
      return;
    }

    onChange({
      [field]: [...data[field], trimmed],
    });

    if (field === "amenities") {
      setCustomAmenity("");
    } else {
      setCustomService("");
    }
  }

  const amenityOptions = [...new Set([...AMENITIES, ...data.amenities])];

  const serviceOptions = [...new Set([...SERVICES, ...data.services])];

  return (
    <div className="space-y-7">
      {/* COMODIDADES */}

      <section>
        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
          <House size={19} className="text-blue-600" />
          Comodidades y características
        </h3>

        <p className="mt-1 text-xs text-slate-500">
          Seleccioná todas las opciones correspondientes.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {amenityOptions.map((item) => {
            const selected = data.amenities.includes(item);

            return (
              <button
                key={item}
                type="button"
                aria-pressed={selected}
                onClick={() => toggle("amenities", item)}
                className={`
                  flex items-center gap-2 rounded-lg
                  border px-3 py-2.5 text-xs font-medium
                  transition-colors
                  ${
                    selected
                      ? "border-blue-300 bg-blue-50 text-blue-700"
                      : "border-slate-200 text-slate-600 hover:bg-slate-50"
                  }
                `}
              >
                {selected ? <Check size={14} /> : <Plus size={14} />}

                {item}
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex gap-2">
          <input
            type="text"
            value={customAmenity}
            maxLength={80}
            onChange={(event) => setCustomAmenity(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();

                addCustom("amenities", customAmenity);
              }
            }}
            placeholder="Agregar otra comodidad..."
            className={inputClass}
          />

          <button
            type="button"
            onClick={() => addCustom("amenities", customAmenity)}
            className="rounded-lg bg-blue-600 px-4 text-white hover:bg-blue-700"
          >
            <Plus size={18} />
          </button>
        </div>
      </section>

      {/* SERVICIOS */}

      <section className="border-t border-slate-200 pt-6">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
          <Zap size={19} className="text-blue-600" />
          Servicios disponibles
        </h3>

        <div className="mt-4 flex flex-wrap gap-2">
          {serviceOptions.map((item) => {
            const selected = data.services.includes(item);

            return (
              <button
                key={item}
                type="button"
                aria-pressed={selected}
                onClick={() => toggle("services", item)}
                className={`
                  flex items-center gap-2 rounded-lg
                  border px-3 py-2.5 text-xs font-medium
                  ${
                    selected
                      ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                      : "border-slate-200 text-slate-600 hover:bg-slate-50"
                  }
                `}
              >
                {selected ? <Check size={14} /> : <Plus size={14} />}

                {item}
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex gap-2">
          <input
            type="text"
            value={customService}
            maxLength={80}
            onChange={(event) => setCustomService(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();

                addCustom("services", customService);
              }
            }}
            placeholder="Agregar otro servicio..."
            className={inputClass}
          />

          <button
            type="button"
            onClick={() => addCustom("services", customService)}
            className="rounded-lg bg-blue-600 px-4 text-white hover:bg-blue-700"
          >
            <Plus size={18} />
          </button>
        </div>
      </section>

      {/* RESUMEN */}

      <section className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <p className="text-xs font-semibold text-slate-700">
          {data.amenities.length} comodidades y {data.services.length} servicios
          seleccionados
        </p>

        <div className="mt-3 flex flex-wrap gap-2">
          {(["amenities", "services"] as const).map((field) =>
            data[field].map((item) => (
              <button
                key={`${field}-${item}`}
                type="button"
                onClick={() => toggle(field, item)}
                className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-600"
              >
                {item}

                <X size={12} />
              </button>
            )),
          )}
        </div>
      </section>
    </div>
  );
}
