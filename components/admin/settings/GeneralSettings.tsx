"use client";

import type { SettingsSectionProps } from "@/types/settings";

import {
  inputClass,
  labelClass,
  textareaClass,
  sectionClass,
  sectionTitleClass,
  sectionDescriptionClass,
} from "./settingsUtils";

export default function GeneralSettings({
  data,
  onChange,
  disabled,
}: SettingsSectionProps<"general">) {
  return (
    <fieldset disabled={disabled} className={sectionClass}>
      <h2 className={sectionTitleClass}>Información general</h2>

      <p className={sectionDescriptionClass}>
        Configurá los datos comerciales e institucionales de la inmobiliaria.
      </p>

      <div className="grid gap-5 sm:grid-cols-2">
        <label>
          <span className={labelClass}>Nombre comercial *</span>

          <input
            value={data.businessName}
            maxLength={120}
            onChange={(event) =>
              onChange({
                businessName: event.target.value,
              })
            }
            className={inputClass}
          />
        </label>

        <label>
          <span className={labelClass}>Razón social</span>

          <input
            value={data.legalName}
            maxLength={200}
            onChange={(event) =>
              onChange({
                legalName: event.target.value,
              })
            }
            placeholder="Razón social de la empresa"
            className={inputClass}
          />
        </label>

        <label>
          <span className={labelClass}>Matrícula profesional</span>

          <input
            value={data.licenseNumber}
            maxLength={100}
            onChange={(event) =>
              onChange({
                licenseNumber: event.target.value,
              })
            }
            placeholder="Número de matrícula"
            className={inputClass}
          />
        </label>

        <label>
          <span className={labelClass}>Eslogan</span>

          <input
            value={data.slogan}
            maxLength={200}
            onChange={(event) =>
              onChange({
                slogan: event.target.value,
              })
            }
            className={inputClass}
          />
        </label>

        <label className="sm:col-span-2">
          <span className={labelClass}>Descripción institucional</span>

          <textarea
            value={data.description}
            maxLength={5000}
            onChange={(event) =>
              onChange({
                description: event.target.value,
              })
            }
            className={textareaClass}
          />

          <p className="mt-1 text-right text-[11px] text-slate-400">
            {data.description.length}/5000
          </p>
        </label>
      </div>
    </fieldset>
  );
}
