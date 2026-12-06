"use client";

import { UserRound, MapPin, House, FileText } from "lucide-react";

import type { ValuationData, ValuationOperation } from "@/types/valuation";

import type { PropertyType, PropertyCondition } from "@/types/property";

import type { ContactSource } from "@/types/contact";

import {
  PROPERTY_TYPE_LABELS,
  PROPERTY_CONDITION_LABELS,
  VALUATION_OPERATION_LABELS,
  CONTACT_SOURCE_LABELS,
  inputClass,
  labelClass,
  textareaClass,
} from "./valuationUtils";

type Props = {
  data: ValuationData;

  onChange: (values: Partial<ValuationData>) => void;
};

type NumericField =
  | "surfaceTotal"
  | "surfaceCovered"
  | "rooms"
  | "bedrooms"
  | "bathrooms"
  | "garages"
  | "age";

const numericFields: {
  key: NumericField;
  label: string;
  step: string;
}[] = [
  {
    key: "surfaceTotal",
    label: "Superficie total (m²)",
    step: "0.01",
  },
  {
    key: "surfaceCovered",
    label: "Superficie cubierta (m²)",
    step: "0.01",
  },
  {
    key: "rooms",
    label: "Ambientes",
    step: "1",
  },
  {
    key: "bedrooms",
    label: "Dormitorios",
    step: "1",
  },
  {
    key: "bathrooms",
    label: "Baños",
    step: "1",
  },
  {
    key: "garages",
    label: "Cocheras",
    step: "1",
  },
  {
    key: "age",
    label: "Antigüedad (años)",
    step: "1",
  },
];

export default function ValuationFields({ data, onChange }: Props) {
  return (
    <div className="space-y-6">
      {/* ========================================= */}
      {/* DATOS DEL PROPIETARIO                     */}
      {/* ========================================= */}

      <section>
        <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-800">
          <UserRound size={18} className="text-blue-600" />
          Datos del propietario
        </h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="sm:col-span-2">
            <span className={labelClass}>Nombre y apellido *</span>

            <input
              required
              minLength={2}
              maxLength={120}
              value={data.name}
              onChange={(event) =>
                onChange({
                  name: event.target.value,
                })
              }
              placeholder="Nombre completo"
              className={inputClass}
            />
          </label>

          <label>
            <span className={labelClass}>Correo electrónico</span>

            <input
              type="email"
              maxLength={200}
              value={data.email}
              onChange={(event) =>
                onChange({
                  email: event.target.value,
                })
              }
              placeholder="propietario@email.com"
              className={inputClass}
            />
          </label>

          <label>
            <span className={labelClass}>Teléfono</span>

            <input
              type="tel"
              maxLength={40}
              value={data.phone}
              onChange={(event) =>
                onChange({
                  phone: event.target.value,
                })
              }
              placeholder="+54 9 11..."
              className={inputClass}
            />
          </label>

          <label className="sm:col-span-2">
            <span className={labelClass}>Origen de la solicitud</span>

            <select
              value={data.source}
              onChange={(event) =>
                onChange({
                  source: event.target.value as ContactSource,
                })
              }
              className={inputClass}
            >
              {Object.entries(CONTACT_SOURCE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <p className="mt-2 text-xs text-slate-400">
          Es obligatorio ingresar al menos un teléfono o correo electrónico.
        </p>
      </section>

      {/* ========================================= */}
      {/* UBICACIÓN                                 */}
      {/* ========================================= */}

      <section className="border-t border-slate-200 pt-5">
        <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-800">
          <MapPin size={18} className="text-blue-600" />
          Ubicación del inmueble
        </h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="sm:col-span-2">
            <span className={labelClass}>Dirección *</span>

            <input
              required
              minLength={3}
              maxLength={250}
              value={data.address}
              onChange={(event) =>
                onChange({
                  address: event.target.value,
                })
              }
              placeholder="Calle y altura"
              className={inputClass}
            />
          </label>

          <label>
            <span className={labelClass}>Localidad *</span>

            <input
              required
              maxLength={100}
              value={data.city}
              onChange={(event) =>
                onChange({
                  city: event.target.value,
                })
              }
              className={inputClass}
            />
          </label>

          <label>
            <span className={labelClass}>Provincia *</span>

            <input
              required
              maxLength={100}
              value={data.province}
              onChange={(event) =>
                onChange({
                  province: event.target.value,
                })
              }
              className={inputClass}
            />
          </label>

          <label className="sm:col-span-2">
            <span className={labelClass}>Barrio</span>

            <input
              maxLength={100}
              value={data.neighborhood}
              onChange={(event) =>
                onChange({
                  neighborhood: event.target.value,
                })
              }
              placeholder="Barrio o zona"
              className={inputClass}
            />
          </label>
        </div>
      </section>

      {/* ========================================= */}
      {/* CARACTERÍSTICAS                           */}
      {/* ========================================= */}

      <section className="border-t border-slate-200 pt-5">
        <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-800">
          <House size={18} className="text-blue-600" />
          Características del inmueble
        </h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <label>
            <span className={labelClass}>Tipo de propiedad</span>

            <select
              value={data.propertyType}
              onChange={(event) =>
                onChange({
                  propertyType: event.target.value as PropertyType,
                })
              }
              className={inputClass}
            >
              {Object.entries(PROPERTY_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className={labelClass}>Operación</span>

            <select
              value={data.operation}
              onChange={(event) =>
                onChange({
                  operation: event.target.value as ValuationOperation,
                })
              }
              className={inputClass}
            >
              {Object.entries(VALUATION_OPERATION_LABELS).map(
                ([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ),
              )}
            </select>
          </label>

          {numericFields.map((field) => (
            <label key={field.key}>
              <span className={labelClass}>{field.label}</span>

              <input
                type="number"
                min={0}
                step={field.step}
                value={data[field.key] || ""}
                onChange={(event) =>
                  onChange({
                    [field.key]: Math.max(0, Number(event.target.value)),
                  })
                }
                placeholder="0"
                className={inputClass}
              />
            </label>
          ))}

          <label>
            <span className={labelClass}>Estado de conservación</span>

            <select
              value={data.condition}
              onChange={(event) =>
                onChange({
                  condition: event.target.value as PropertyCondition,
                })
              }
              className={inputClass}
            >
              {Object.entries(PROPERTY_CONDITION_LABELS).map(
                ([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ),
              )}
            </select>
          </label>
        </div>

        <p className="mt-3 text-xs text-slate-400">
          Podés dejar las características sin completar y actualizarlas después
          de visitar el inmueble.
        </p>
      </section>

      {/* ========================================= */}
      {/* DESCRIPCIÓN                               */}
      {/* ========================================= */}

      <section className="border-t border-slate-200 pt-5">
        <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-800">
          <FileText size={18} className="text-blue-600" />
          Información adicional
        </h3>

        <label className="block">
          <span className={labelClass}>Descripción del inmueble</span>

          <textarea
            maxLength={5000}
            value={data.description}
            onChange={(event) =>
              onChange({
                description: event.target.value,
              })
            }
            placeholder="Características adicionales, reformas, comodidades..."
            className={textareaClass}
          />
        </label>
      </section>
    </div>
  );
}
