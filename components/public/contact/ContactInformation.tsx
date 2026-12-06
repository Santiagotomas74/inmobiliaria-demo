"use client";

import { Phone, Mail, MapPin, Clock, ArrowUpRight } from "lucide-react";

import { FaWhatsapp } from "react-icons/fa6";

import { usePublicSettings } from "@/context/PublicSettingsContext";
import { trackAnalyticsEvent } from "@/services/analyticsService";

import {
  SOCIAL_NETWORKS,
  isValidExternalUrl,
} from "@/components/public/shared/publicUtils";

export default function ContactInformation() {
  const settings = usePublicSettings();

  const { general, contact, location, social } = settings;

  const address = [contact.address, location.city, location.province]
    .filter(Boolean)
    .join(", ");

  const whatsappNumber = contact.whatsapp.replace(/\D/g, "");

  const whatsappUrl = /^[1-9]\d{7,14}$/.test(whatsappNumber)
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
        contact.whatsappMessage || "Hola, quisiera realizar una consulta.",
      )}`
    : "";

  const socialNetworks = SOCIAL_NETWORKS.filter((network) =>
    isValidExternalUrl(social[network.key]),
  );

  const items = [
    {
      label: "Teléfono",
      value: contact.phone,
      icon: Phone,
      href: `tel:${contact.phone.replace(/[^\d+]/g, "")}`,
    },
    {
      label: "Teléfono alternativo",
      value: contact.secondaryPhone,
      icon: Phone,
      href: `tel:${contact.secondaryPhone.replace(/[^\d+]/g, "")}`,
    },
    {
      label: "Correo electrónico",
      value: contact.email,
      icon: Mail,
      href: `mailto:${contact.email}`,
    },
    {
      label: "Dirección",
      value: address,
      icon: MapPin,
      href: "",
    },
    {
      label: "Horarios de atención",
      value: contact.businessHours,
      icon: Clock,
      href: "",
    },
  ].filter((item) => item.value.trim());

  function handleWhatsAppClick() {
    void trackAnalyticsEvent({
      event: "whatsapp_click",

      source: "contact_page",
    });
  }

  function handlePhoneClick() {
    void trackAnalyticsEvent({
      event: "phone_click",

      source: "contact_page",
    });
  }

  return (
    <aside className="space-y-5">
      {/* INFORMACIÓN COMERCIAL */}

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold text-brand-primary">
          Información de contacto
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Comunicate con {general.businessName}.
        </p>

        <div className="mt-7 space-y-6">
          {items.map((item) => {
            const Icon = item.icon;

            return (
              <div key={item.label} className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-primary/5 text-brand-primary">
                  <Icon size={21} />
                </div>

                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-slate-800">
                    {item.label}
                  </h3>

                  {item.href ? (
                    <a
                      href={item.href}
                      className="mt-1 block break-words text-sm leading-relaxed text-slate-500 hover:text-brand-secondary"
                    >
                      {item.value}
                    </a>
                  ) : (
                    <p className="mt-1 whitespace-pre-line break-words text-sm leading-relaxed text-slate-500">
                      {item.value}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* WHATSAPP */}

      {whatsappUrl && (
        <div className="rounded-3xl bg-emerald-600 p-6 text-white">
          <FaWhatsapp size={34} />

          <h3 className="mt-4 text-xl font-bold">¿Preferís WhatsApp?</h3>

          <p className="mt-3 text-sm leading-relaxed text-emerald-50">
            Comunicate directamente con nuestro equipo para recibir atención
            personalizada.
          </p>

          <a
            href={whatsappUrl}
            onClick={handleWhatsAppClick}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-emerald-700 hover:bg-emerald-50"
          >
            Iniciar conversación
            <ArrowUpRight size={17} />
          </a>
        </div>
      )}

      {/* REDES SOCIALES */}

      {socialNetworks.length > 0 && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="font-bold text-brand-primary">
            Seguinos en nuestras redes
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            Conocé nuestras novedades y propiedades.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            {socialNetworks.map((network) => {
              const Icon = network.icon;

              return (
                <a
                  key={network.key}
                  href={social[network.key]}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={network.label}
                  title={network.label}
                  className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-primary/5 text-brand-primary transition-colors hover:bg-brand-primary hover:text-white"
                >
                  <Icon size={19} />
                </a>
              );
            })}
          </div>
        </div>
      )}
    </aside>
  );
}
