"use client";

import {
  Phone,
  MessageCircle,
  MapPin,
  Clock3,
  ExternalLink,
} from "lucide-react";

import type { SettingsSectionProps } from "@/types/settings";

import {
  inputClass,
  labelClass,
  textareaClass,
  sectionClass,
  sectionTitleClass,
  sectionDescriptionClass,
} from "./settingsUtils";

export default function ContactSettings({
  data,
  onChange,
  disabled,
}: SettingsSectionProps<"contact">) {
  const whatsappNumber = data.whatsapp.replace(/^\+/, "");

  const whatsappUrl = /^[1-9]\d{7,14}$/.test(whatsappNumber)
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
        data.whatsappMessage,
      )}`
    : "";

  return (
    <fieldset disabled={disabled} className="space-y-5">
      {/* CONTACTO GENERAL */}

      <section className={sectionClass}>
        <h2 className="mb-1 flex items-center gap-2 text-sm font-semibold text-slate-800">
          <Phone size={18} className="text-blue-600" />
          Información de contacto
        </h2>

        <p className={sectionDescriptionClass}>
          Estos datos estarán disponibles para los visitantes de la página.
        </p>

        <div className="grid gap-5 sm:grid-cols-2">
          <label>
            <span className={labelClass}>Teléfono principal</span>

            <input
              type="tel"
              value={data.phone}
              onChange={(event) =>
                onChange({
                  phone: event.target.value,
                })
              }
              placeholder="011 0000-0000"
              className={inputClass}
            />
          </label>

          <label>
            <span className={labelClass}>Teléfono secundario</span>

            <input
              type="tel"
              value={data.secondaryPhone}
              onChange={(event) =>
                onChange({
                  secondaryPhone: event.target.value,
                })
              }
              className={inputClass}
            />
          </label>

          <label className="sm:col-span-2">
            <span className={labelClass}>Correo electrónico</span>

            <input
              type="email"
              value={data.email}
              onChange={(event) =>
                onChange({
                  email: event.target.value,
                })
              }
              placeholder="contacto@inmobiliaria.com"
              className={inputClass}
            />
          </label>
        </div>
      </section>

      {/* WHATSAPP */}

      <section className={sectionClass}>
        <h2 className="mb-1 flex items-center gap-2 text-sm font-semibold text-slate-800">
          <MessageCircle size={18} className="text-emerald-600" />
          WhatsApp
        </h2>

        <p className={sectionDescriptionClass}>
          Configurá el contacto directo con los potenciales clientes.
        </p>

        <div className="space-y-5">
          <label className="block">
            <span className={labelClass}>Número de WhatsApp</span>

            <input
              type="tel"
              value={data.whatsapp}
              onChange={(event) =>
                onChange({
                  whatsapp: event.target.value.replace(/[^\d+]/g, ""),
                })
              }
              placeholder="5491100000000"
              className={inputClass}
            />

            <p className="mt-2 text-xs text-slate-400">
              Para celulares argentinos utilizá 549 seguido del código de área y
              número, sin 0 ni 15.
            </p>
          </label>

          <label className="block">
            <span className={labelClass}>Mensaje predeterminado</span>

            <textarea
              value={data.whatsappMessage}
              maxLength={1000}
              onChange={(event) =>
                onChange({
                  whatsappMessage: event.target.value,
                })
              }
              className={textareaClass}
            />
          </label>

          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              <MessageCircle size={16} />
              Probar enlace de WhatsApp
              <ExternalLink size={13} />
            </a>
          )}
        </div>
      </section>

      {/* OFICINA */}

      <section className={sectionClass}>
        <h2 className={sectionTitleClass}>Oficina y horarios</h2>

        <p className={sectionDescriptionClass}>
          Información comercial de atención al público.
        </p>

        <div className="space-y-5">
          <label className="block">
            <span className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-700">
              <MapPin size={15} />
              Dirección comercial
            </span>

            <input
              value={data.address}
              onChange={(event) =>
                onChange({
                  address: event.target.value,
                })
              }
              placeholder="Calle, altura y localidad"
              className={inputClass}
            />
          </label>

          <label className="block">
            <span className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-700">
              <Clock3 size={15} />
              Horarios de atención
            </span>

            <textarea
              value={data.businessHours}
              onChange={(event) =>
                onChange({
                  businessHours: event.target.value,
                })
              }
              className={textareaClass}
            />
          </label>
        </div>
      </section>
    </fieldset>
  );
}
