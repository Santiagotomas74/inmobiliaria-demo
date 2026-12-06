"use client";

import type { StepProps, PropertyFormData } from "./formTypes";

import { inputClass, labelClass, textareaClass } from "./formStyles";

const propertyTypes = [
  { value: "casa", label: "Casa" },
  { value: "departamento", label: "Departamento" },
  { value: "ph", label: "PH" },
  { value: "terreno", label: "Terreno" },
  { value: "local", label: "Local comercial" },
  { value: "oficina", label: "Oficina" },
  { value: "galpon", label: "Galpón" },
  { value: "quinta", label: "Quinta" },
  { value: "duplex", label: "Dúplex" },
  { value: "cochera", label: "Cochera" },
  { value: "otro", label: "Otro" },
];

export default function GeneralStep({ data, onChange }: StepProps) {
  return (
    <div className="space-y-5">
      <label className="block">
        <span className={labelClass}>Título de la publicación *</span>

        <input
          type="text"
          value={data.title}
          maxLength={150}
          onChange={(event) => onChange({ title: event.target.value })}
          placeholder="Ej. Casa moderna de 4 ambientes en San Miguel"
          className={inputClass}
        />

        <p className="mt-1.5 text-right text-[11px] text-slate-400">
          {data.title.length}/150 caracteres
        </p>
      </label>

      <div className="grid gap-5 sm:grid-cols-2">
        <label>
          <span className={labelClass}>Tipo de propiedad *</span>

          <select
            value={data.type}
            onChange={(event) =>
              onChange({
                type: event.target.value as PropertyFormData["type"],
              })
            }
            className={inputClass}
          >
            {propertyTypes.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span className={labelClass}>Tipo de operación *</span>

          <select
            value={data.operation}
            onChange={(event) =>
              onChange({
                operation: event.target.value as PropertyFormData["operation"],
              })
            }
            className={inputClass}
          >
            <option value="venta">Venta</option>
            <option value="alquiler">Alquiler</option>
            <option value="alquiler_temporario">Alquiler temporario</option>
          </select>
        </label>
      </div>

      <label className="block">
        <span className={labelClass}>Descripción de la propiedad *</span>

        <textarea
          value={data.description}
          maxLength={10000}
          onChange={(event) =>
            onChange({
              description: event.target.value,
            })
          }
          placeholder="Describí la distribución, características, estado y ventajas de la propiedad..."
          className={textareaClass}
        />

        <p className="mt-1.5 text-right text-[11px] text-slate-400">
          {data.description.length}/10000 caracteres
        </p>
      </label>
    </div>
  );
}
