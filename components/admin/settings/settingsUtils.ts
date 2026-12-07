import type { SettingsData, SettingsImage } from "@/types/settings";

export const inputClass =
  "h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition-all placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100";

export const labelClass = "mb-2 block text-xs font-semibold text-slate-700";

export const textareaClass =
  "min-h-[120px] w-full resize-y rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export const sectionClass =
  "rounded-xl border border-slate-200 bg-white p-4 sm:p-5";

export const sectionTitleClass = "mb-1 text-sm font-semibold text-slate-800";

export const sectionDescriptionClass =
  "mb-5 text-xs leading-relaxed text-slate-500";

/* ========================================= */
/* OBTENER IMÁGENES DE CONFIGURACIÓN          */
/* ========================================= */

export function getSettingsImages(data: SettingsData): SettingsImage[] {
  return [
    data.branding.logo,

    data.branding.favicon,

    data.website.heroImage,

    data.website.aboutImage,
  ].filter((image): image is SettingsImage => Boolean(image?.publicId));
}

/* ========================================= */
/* EXTRAER DATOS EDITABLES                    */
/* ========================================= */

export function extractSettingsData(data: SettingsData): SettingsData {
  return structuredClone({
    general: data.general,

    branding: data.branding,

    contact: data.contact,

    social: data.social,

    website: {
      ...data.website,

      aboutImage: {
        url: data.website.aboutImage?.url ?? "",

        publicId: data.website.aboutImage?.publicId ?? "",
      },
    },

    location: data.location,
  });
}
