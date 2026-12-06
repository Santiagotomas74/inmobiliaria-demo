"use client";

import {
  Camera,
  Users,
  Play,
  BriefcaseBusiness,
  Music,
  ExternalLink,
  type LucideIcon,
} from "lucide-react";

import type {
  SettingsSectionProps,
  SocialSettingsData,
} from "@/types/settings";

import {
  inputClass,
  labelClass,
  sectionClass,
  sectionTitleClass,
  sectionDescriptionClass,
} from "./settingsUtils";

/* ========================================= */
/* REDES SOCIALES                            */
/* ========================================= */

const socialNetworks: {
  key: keyof SocialSettingsData;
  label: string;
  icon: LucideIcon;
  style: string;
  placeholder: string;
}[] = [
  {
    key: "instagram",
    label: "Instagram",
    icon: Camera,
    style: "bg-pink-50 text-pink-600",
    placeholder: "https://instagram.com/",
  },
  {
    key: "facebook",
    label: "Facebook",
    icon: Users,
    style: "bg-blue-50 text-blue-600",
    placeholder: "https://facebook.com/",
  },
  {
    key: "tiktok",
    label: "TikTok",
    icon: Music,
    style: "bg-slate-100 text-slate-900",
    placeholder: "https://tiktok.com/@",
  },
  {
    key: "linkedin",
    label: "LinkedIn",
    icon: BriefcaseBusiness,
    style: "bg-blue-50 text-blue-700",
    placeholder: "https://linkedin.com/company/",
  },
  {
    key: "youtube",
    label: "YouTube",
    icon: Play,
    style: "bg-red-50 text-red-600",
    placeholder: "https://youtube.com/@",
  },
];

/* ========================================= */
/* VALIDAR URL                               */
/* ========================================= */

function isValidUrl(value: string) {
  try {
    const url = new URL(value);

    return ["https:", "http:"].includes(url.protocol);
  } catch {
    return false;
  }
}

/* ========================================= */
/* COMPONENTE PRINCIPAL                      */
/* ========================================= */

export default function SocialSettings({
  data,
  onChange,
  disabled,
}: SettingsSectionProps<"social">) {
  return (
    <fieldset disabled={disabled} className={sectionClass}>
      <h2 className={sectionTitleClass}>Redes sociales</h2>

      <p className={sectionDescriptionClass}>
        Vinculá las cuentas oficiales de la inmobiliaria. Las redes sin
        completar no aparecerán en el sitio público.
      </p>

      <div className="divide-y divide-slate-100">
        {socialNetworks.map((network) => {
          const Icon = network.icon;

          return (
            <div
              key={network.key}
              className="flex items-start gap-3 py-5 first:pt-0 last:pb-0"
            >
              {/* ICONO */}

              <div
                className={`mt-5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${network.style}`}
              >
                <Icon size={22} />
              </div>

              {/* CAMPO */}

              <label className="min-w-0 flex-1">
                <span className={labelClass}>{network.label}</span>

                <div className="flex items-center gap-2">
                  <input
                    type="url"
                    value={data[network.key]}
                    onChange={(event) =>
                      onChange({
                        [network.key]: event.target.value,
                      })
                    }
                    placeholder={network.placeholder}
                    className={inputClass}
                  />

                  {/* ABRIR RED SOCIAL */}

                  {isValidUrl(data[network.key]) && (
                    <a
                      href={data[network.key]}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`Abrir ${network.label}`}
                      className="rounded-lg border border-slate-200 p-3 text-blue-600 transition-colors hover:bg-blue-50"
                    >
                      <ExternalLink size={16} />
                    </a>
                  )}
                </div>
              </label>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
