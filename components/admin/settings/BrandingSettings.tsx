"use client";

import { Building2, Palette, RotateCcw } from "lucide-react";

import type { SettingsSectionProps } from "@/types/settings";

import { DEFAULT_SETTINGS } from "@/config/defaultSettings";

import SettingsImageUploader from "./SettingsImageUploader";

import {
  inputClass,
  labelClass,
  sectionClass,
  sectionTitleClass,
  sectionDescriptionClass,
} from "./settingsUtils";

type Props = SettingsSectionProps<"branding"> & {
  businessName: string;

  protectedIds: string[];

  onBusyChange: (busy: boolean) => void;
};

const colorFields = [
  {
    key: "primaryColor",
    label: "Color principal",
    description: "Navbar, Footer y fondos principales.",
  },
  {
    key: "secondaryColor",
    label: "Color secundario",
    description: "Botones, enlaces y acciones.",
  },
  {
    key: "accentColor",
    label: "Color de acento",
    description: "Detalles y elementos destacados.",
  },
] as const;

function validColor(value: string) {
  return /^#[0-9a-f]{6}$/i.test(value);
}

export default function BrandingSettings({
  data,
  onChange,
  businessName,
  protectedIds,
  onBusyChange,
  disabled,
}: Props) {
  return (
    <fieldset disabled={disabled} className="space-y-5">
      {/* LOGOTIPO Y FAVICON */}

      <section className={sectionClass}>
        <h2 className={sectionTitleClass}>Logotipo e identidad</h2>

        <p className={sectionDescriptionClass}>
          Personalizá las imágenes que identifican a tu inmobiliaria.
        </p>

        <div className="grid gap-5 md:grid-cols-2">
          <SettingsImageUploader
            label="Logotipo comercial"
            description="Recomendado: PNG con fondo transparente."
            value={data.logo}
            onChange={(logo) => onChange({ logo })}
            protectedIds={protectedIds}
            onBusyChange={onBusyChange}
            disabled={disabled}
            variant="logo"
          />

          <SettingsImageUploader
            label="Favicon"
            description="Imagen cuadrada para la pestaña del navegador."
            value={data.favicon}
            onChange={(favicon) => onChange({ favicon })}
            protectedIds={protectedIds}
            onBusyChange={onBusyChange}
            disabled={disabled}
            variant="favicon"
          />
        </div>
      </section>

      {/* COLORES */}

      <section className={sectionClass}>
        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
              <Palette size={18} className="text-blue-600" />
              Colores institucionales
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Definí la apariencia del sitio público.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              onChange({
                primaryColor: DEFAULT_SETTINGS.branding.primaryColor,

                secondaryColor: DEFAULT_SETTINGS.branding.secondaryColor,

                accentColor: DEFAULT_SETTINGS.branding.accentColor,
              })
            }
            className="flex items-center gap-1 text-xs font-medium text-blue-600"
          >
            <RotateCcw size={14} />
            Restablecer
          </button>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {colorFields.map((field) => (
            <div key={field.key}>
              <label className={labelClass}>{field.label}</label>

              <div className="flex items-center gap-2">
                <input
                  type="color"
                  aria-label={field.label}
                  value={
                    validColor(data[field.key]) ? data[field.key] : "#000000"
                  }
                  onChange={(event) =>
                    onChange({
                      [field.key]: event.target.value,
                    })
                  }
                  className="h-11 w-12 shrink-0 cursor-pointer rounded-lg border border-slate-200 bg-white p-1"
                />

                <input
                  value={data[field.key]}
                  maxLength={7}
                  onChange={(event) =>
                    onChange({
                      [field.key]: event.target.value,
                    })
                  }
                  className={`${inputClass} font-mono`}
                />
              </div>

              <p className="mt-2 text-[11px] text-slate-400">
                {field.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* VISTA PREVIA */}

      <section className={sectionClass}>
        <h2 className={sectionTitleClass}>Vista previa</h2>

        <p className={sectionDescriptionClass}>
          Visualizá cómo se combinarán los colores en la página pública.
        </p>

        <div className="overflow-hidden rounded-xl border border-slate-200">
          <div
            style={{
              backgroundColor: data.primaryColor,
            }}
            className="flex items-center justify-between gap-4 px-5 py-4 text-white"
          >
            <div className="flex items-center gap-3">
              {data.logo.url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={data.logo.url}
                  alt="Logotipo"
                  className="h-10 max-w-24 object-contain"
                />
              ) : (
                <Building2 size={25} />
              )}

              <span className="text-sm font-bold">{businessName}</span>
            </div>

            <div className="hidden gap-4 text-xs sm:flex">
              <span>Inicio</span>

              <span>Propiedades</span>

              <span>Contacto</span>
            </div>
          </div>

          <div className="bg-slate-50 px-6 py-10 sm:px-10">
            <div
              style={{
                backgroundColor: data.accentColor,
              }}
              className="mb-4 h-1 w-14 rounded-full"
            />

            <h3 className="text-2xl font-bold text-slate-900">
              Encontrá tu próximo hogar
            </h3>

            <p className="mt-3 text-sm text-slate-500">
              Descubrí nuestras propiedades disponibles.
            </p>

            <span
              style={{
                backgroundColor: data.secondaryColor,
              }}
              className="mt-5 inline-block rounded-lg px-5 py-3 text-xs font-semibold text-white"
            >
              Ver propiedades
            </span>
          </div>
        </div>
      </section>
    </fieldset>
  );
}
