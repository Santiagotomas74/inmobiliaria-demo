"use client";

import { LayoutTemplate, Search, SlidersHorizontal } from "lucide-react";

import type {
  SettingsSectionProps,
  WebsiteSettingsData,
} from "@/types/settings";

import SettingsImageUploader from "./SettingsImageUploader";

import {
  inputClass,
  labelClass,
  textareaClass,
  sectionClass,
  sectionTitleClass,
  sectionDescriptionClass,
} from "./settingsUtils";

type Props = SettingsSectionProps<"website"> & {
  protectedIds: string[];

  onBusyChange: (busy: boolean) => void;
};

type BooleanField = {
  [K in keyof WebsiteSettingsData]: WebsiteSettingsData[K] extends boolean
    ? K
    : never;
}[keyof WebsiteSettingsData];

const visibilityFields: {
  key: BooleanField;
  title: string;
  description: string;
}[] = [
  {
    key: "showFeaturedProperties",
    title: "Propiedades destacadas",
    description: "Mostrar las propiedades destacadas en el inicio.",
  },
  {
    key: "showPropertyMap",
    title: "Mapa interactivo",
    description: "Permitir explorar propiedades desde el mapa.",
  },
  {
    key: "showWhatsAppButton",
    title: "Botón flotante de WhatsApp",
    description: "Mostrar un acceso directo al contacto.",
  },
  {
    key: "showValuationSection",
    title: "Solicitud de tasaciones",
    description: "Mostrar la sección de valoración de inmuebles.",
  },
];

export default function WebsiteSettings({
  data,
  onChange,
  protectedIds,
  onBusyChange,
  disabled,
}: Props) {
  return (
    <fieldset disabled={disabled} className="space-y-5">
      {/* HERO PRINCIPAL */}

      <section className={sectionClass}>
        <h2 className="mb-1 flex items-center gap-2 text-sm font-semibold text-slate-800">
          <LayoutTemplate size={18} className="text-blue-600" />
          Portada principal
        </h2>

        <p className={sectionDescriptionClass}>
          Personalizá la primera sección que verán los visitantes de tu página.
        </p>

        <div className="space-y-5">
          <label className="block">
            <span className={labelClass}>Título principal *</span>

            <input
              value={data.heroTitle}
              maxLength={200}
              onChange={(event) =>
                onChange({
                  heroTitle: event.target.value,
                })
              }
              className={inputClass}
            />
          </label>

          <label className="block">
            <span className={labelClass}>Subtítulo</span>

            <textarea
              value={data.heroSubtitle}
              maxLength={500}
              onChange={(event) =>
                onChange({
                  heroSubtitle: event.target.value,
                })
              }
              className={textareaClass}
            />
          </label>

          <SettingsImageUploader
            label="Imagen de portada"
            description="Recomendado: imagen horizontal de 1920 × 1080 píxeles."
            value={data.heroImage}
            onChange={(heroImage) => onChange({ heroImage })}
            protectedIds={protectedIds}
            onBusyChange={onBusyChange}
            disabled={disabled}
            variant="cover"
          />
        </div>
      </section>

      {/* SOBRE NOSOTROS */}

      <section className={sectionClass}>
        <h2 className={sectionTitleClass}>Sobre nosotros</h2>

        <p className={sectionDescriptionClass}>
          Contenido de la sección institucional.
        </p>

        <div className="space-y-5">
          <label className="block">
            <span className={labelClass}>Título</span>

            <input
              value={data.aboutTitle}
              maxLength={200}
              onChange={(event) =>
                onChange({
                  aboutTitle: event.target.value,
                })
              }
              className={inputClass}
            />
          </label>

          <label className="block">
            <span className={labelClass}>Descripción</span>

            <textarea
              value={data.aboutDescription}
              maxLength={10000}
              onChange={(event) =>
                onChange({
                  aboutDescription: event.target.value,
                })
              }
              className={`${textareaClass} min-h-44`}
            />
          </label>
        </div>
      </section>

      {/* VISIBILIDAD */}

      <section className={sectionClass}>
        <h2 className="mb-1 flex items-center gap-2 text-sm font-semibold text-slate-800">
          <SlidersHorizontal size={18} className="text-blue-600" />
          Secciones visibles
        </h2>

        <p className={sectionDescriptionClass}>
          Elegí qué funcionalidades estarán disponibles en la página pública.
        </p>

        <div className="divide-y divide-slate-100">
          {visibilityFields.map((field) => (
            <div
              key={field.key}
              className="flex items-center justify-between gap-4 py-4"
            >
              <div>
                <p className="text-sm font-medium text-slate-700">
                  {field.title}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {field.description}
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-label={field.title}
                aria-checked={data[field.key]}
                onClick={() =>
                  onChange({
                    [field.key]: !data[field.key],
                  })
                }
                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                  data[field.key] ? "bg-blue-600" : "bg-slate-300"
                }`}
              >
                <span
                  className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
                    data[field.key] ? "translate-x-6" : "translate-x-1"
                  } left-0`}
                />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* SEO */}

      <section className={sectionClass}>
        <h2 className="mb-1 flex items-center gap-2 text-sm font-semibold text-slate-800">
          <Search size={18} className="text-blue-600" />
          Posicionamiento SEO
        </h2>

        <p className={sectionDescriptionClass}>
          Configurá la información que podrán utilizar los motores de búsqueda.
        </p>

        <div className="space-y-5">
          <label className="block">
            <span className={labelClass}>Título SEO</span>

            <input
              value={data.seoTitle}
              maxLength={150}
              onChange={(event) =>
                onChange({
                  seoTitle: event.target.value,
                })
              }
              className={inputClass}
            />

            <p className="mt-1 text-xs text-slate-400">
              {data.seoTitle.length} caracteres. Recomendado: alrededor de 60.
            </p>
          </label>

          <label className="block">
            <span className={labelClass}>Descripción SEO</span>

            <textarea
              value={data.seoDescription}
              maxLength={300}
              onChange={(event) =>
                onChange({
                  seoDescription: event.target.value,
                })
              }
              className={textareaClass}
            />

            <p className="mt-1 text-xs text-slate-400">
              {data.seoDescription.length} caracteres. Recomendado: alrededor de
              150 a 160.
            </p>
          </label>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="mb-3 text-xs font-semibold text-slate-500">
              Vista previa orientativa en buscadores
            </p>

            <p className="text-xs text-slate-600">www.tuinmobiliaria.com.ar</p>

            <p className="mt-1 text-lg text-blue-700">
              {data.seoTitle || "Título de la página"}
            </p>

            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {data.seoDescription || "Descripción de la inmobiliaria."}
            </p>
          </div>
        </div>
      </section>
    </fieldset>
  );
}
