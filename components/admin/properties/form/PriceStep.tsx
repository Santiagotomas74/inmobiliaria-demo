"use client";

import { DollarSign, Info } from "lucide-react";

import type { StepProps, PropertyFormData } from "./formTypes";

import { inputClass, labelClass, sectionClass } from "./formStyles";

export default function PriceStep({ data, onChange }: StepProps) {
  return (
    <div className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <label>
          <span className={labelClass}>Moneda *</span>

          <select
            value={data.currency}
            onChange={(event) =>
              onChange({
                currency: event.target.value as PropertyFormData["currency"],
              })
            }
            className={inputClass}
          >
            <option value="USD">Dólares estadounidenses (USD)</option>

            <option value="ARS">Pesos argentinos (ARS)</option>
          </select>
        </label>

        <label>
          <span className={labelClass}>Precio de la propiedad *</span>

          <input
            type="number"
            min={0}
            step="any"
            disabled={data.priceOnRequest}
            value={data.price || ""}
            onChange={(event) =>
              onChange({
                price: Math.max(0, Number(event.target.value)),
              })
            }
            placeholder="150000"
            className={inputClass}
          />
        </label>

        <label>
          <span className={labelClass}>Expensas mensuales (ARS)</span>

          <input
            type="number"
            min={0}
            value={data.expenses || ""}
            onChange={(event) =>
              onChange({
                expenses: Math.max(0, Number(event.target.value)),
              })
            }
            placeholder="0"
            className={inputClass}
          />
        </label>
      </div>

      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4">
        <input
          type="checkbox"
          checked={data.priceOnRequest}
          onChange={(event) =>
            onChange({
              priceOnRequest: event.target.checked,
            })
          }
          className="mt-1 h-4 w-4 accent-blue-600"
        />

        <div>
          <p className="text-sm font-semibold text-slate-800">
            Precio a consultar
          </p>

          <p className="mt-1 text-xs text-slate-500">
            El precio no será mostrado públicamente. Los interesados deberán
            comunicarse con la inmobiliaria.
          </p>
        </div>
      </label>

      <div className={sectionClass}>
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
            <DollarSign size={25} />
          </div>

          <div>
            <p className="text-xs text-slate-500">Vista previa del precio</p>

            <p className="mt-1 text-2xl font-bold text-slate-900">
              {data.priceOnRequest
                ? "Consultar precio"
                : `${data.currency} ${data.price.toLocaleString("es-AR")}`}
            </p>
          </div>
        </div>

        {data.expenses > 0 && (
          <p className="mt-3 text-xs text-slate-500">
            Expensas: ARS {data.expenses.toLocaleString("es-AR")}
          </p>
        )}
      </div>

      <div className="flex items-start gap-2 text-xs text-slate-500">
        <Info size={16} className="shrink-0 text-blue-600" />
        Los importes se almacenan en su moneda original. No se realizan
        conversiones automáticas.
      </div>
    </div>
  );
}
