"use client";

import Link from "next/link";

import {
  Building2,
  Phone,
  Mail,
  MessageSquare,
  Clock,
  CalendarDays,
} from "lucide-react";
import { usePropertyAnalytics } from "@/hooks/usePropertyAnalytics";
import { FaWhatsapp } from "react-icons/fa6";

import { usePublicSettings } from "@/context/PublicSettingsContext";

import type { PublicProperty } from "@/types/publicProperty";

type Props = {
  property: PublicProperty;
};

/* ========================================= */
/* CONTACTO POR PROPIEDAD                    */
/* ========================================= */

export default function PropertyContactCard({ property }: Props) {
  const { general, branding, contact } = usePublicSettings();
  const { trackWhatsApp, trackPhone } = usePropertyAnalytics({
    propertyId: property._id,
    source: "property_detail",
  });

  const whatsappNumber = contact.whatsapp.replace(/\D/g, "");

  const validWhatsApp = /^[1-9]\d{7,14}$/.test(whatsappNumber);

  function handleWhatsApp() {
    if (!validWhatsApp) return;

    const propertyUrl = `${window.location.origin}/propiedades/${property._id}`;

    const message = [
      `Hola, quisiera recibir información sobre la siguiente propiedad:`,

      property.title,

      propertyUrl,

      "Muchas gracias.",
    ].join("\n\n");

    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    trackWhatsApp();
    window.open(
      url,

      "_blank",

      "noopener,noreferrer",
    );
  }

  const phone = contact.phone.replace(/[^\d+]/g, "");

  return (
    <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      {/* INMOBILIARIA */}

      <div className="flex items-center gap-4 border-b border-slate-100 pb-5">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-brand-primary/5">
          {branding.logo.url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={branding.logo.url}
              alt={general.businessName}
              className="h-full w-full object-contain p-2"
            />
          ) : (
            <Building2 size={28} className="text-brand-primary" />
          )}
        </div>

        <div className="min-w-0">
          <h3 className="font-bold text-brand-primary">
            {general.businessName}
          </h3>

          {general.licenseNumber && (
            <p className="mt-1 text-xs text-slate-500">
              {general.licenseNumber}
            </p>
          )}

          <p className="mt-1 text-xs text-slate-400">
            Asesoramiento inmobiliario
          </p>
        </div>
      </div>

      {/* MENSAJE */}

      <h2 className="mt-6 text-lg font-bold text-brand-primary">
        ¿Te interesa esta propiedad?
      </h2>

      <p className="mt-2 text-sm leading-relaxed text-slate-500">
        Contactanos para recibir más información o coordinar una visita.
      </p>

      {/* ACCIONES */}

      <div className="mt-6 space-y-3">
        {validWhatsApp && (
          <button
            type="button"
            onClick={handleWhatsApp}
            className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#25D366] px-4 py-4 text-sm font-semibold text-white transition-colors hover:bg-[#1ebe5b]"
          >
            <FaWhatsapp size={21} />
            Consultar por WhatsApp
          </button>
        )}

        <Link
          href={`/contacto?propertyId=${encodeURIComponent(property._id)}`}
          className="flex w-full items-center justify-center gap-3 rounded-xl bg-brand-primary px-4 py-4 text-sm font-semibold text-white transition-opacity hover:opacity-90"
        >
          <MessageSquare size={19} />
          Enviar consulta
        </Link>
        <Link
          href={`/contacto?propertyId=${encodeURIComponent(
            property._id,
          )}&type=visita`}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-brand-primary px-4 py-3 text-sm font-semibold text-brand-primary transition-colors hover:bg-brand-primary/5"
        >
          <CalendarDays size={18} />
          Coordinar una visita
        </Link>

        {phone && (
          <a
            href={`tel:${phone}`}
            onClick={trackPhone}
            className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-brand-primary hover:bg-slate-50"
          >
            <Phone size={17} />

            {contact.phone}
          </a>
        )}

        {contact.email && (
          <a
            href={`mailto:${contact.email}?subject=${encodeURIComponent(`Consulta por ${property.title}`)}`}
            className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 px-4 py-3 text-xs font-semibold text-brand-primary hover:bg-slate-50"
          >
            <Mail size={17} className="shrink-0" />

            <span className="truncate">{contact.email}</span>
          </a>
        )}
      </div>

      {/* HORARIOS */}

      {contact.businessHours && (
        <div className="mt-6 flex items-start gap-3 border-t border-slate-100 pt-5">
          <Clock size={17} className="mt-0.5 shrink-0 text-slate-400" />

          <div>
            <p className="text-xs font-semibold text-slate-700">
              Horarios de atención
            </p>

            <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-slate-500">
              {contact.businessHours}
            </p>
          </div>
        </div>
      )}
    </aside>
  );
}
