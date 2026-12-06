"use client";

import Link from "next/link";
import { trackAnalyticsEvent } from "@/services/analyticsService";
import {
  Building2,
  Phone,
  Mail,
  MapPin,
  ArrowUpRight,
  ChevronRight,
} from "lucide-react";

import { FaWhatsapp } from "react-icons/fa6";

import { usePublicSettings } from "@/context/PublicSettingsContext";

import {
  SOCIAL_NETWORKS,
  isValidExternalUrl,
  getPhoneUrl,
  getWhatsAppUrl,
} from "../shared/publicUtils";

/* ========================================= */
/* ENLACES                                   */
/* ========================================= */

const propertyLinks = [
  {
    label: "Propiedades en venta",
    href: "/propiedades?operation=venta",
  },
  {
    label: "Propiedades en alquiler",
    href: "/propiedades?operation=alquiler",
  },
  {
    label: "Alquileres temporarios",
    href: "/propiedades?operation=alquiler_temporario",
  },
  {
    label: "Mapa de propiedades",
    href: "/mapa",
  },
];

const companyLinks = [
  {
    label: "Inicio",
    href: "/",
  },
  {
    label: "Sobre nosotros",
    href: "/nosotros",
  },
  {
    label: "Solicitar tasación",
    href: "/tasaciones",
  },
  {
    label: "Contacto",
    href: "/contacto",
  },
  {
    label: "Mis favoritos",
    href: "/favoritos",
  },
];

/* ========================================= */
/* COMPONENTE PRINCIPAL                      */
/* ========================================= */

export default function Footer() {
  const settings = usePublicSettings();

  const { general, branding, contact, social, location } = settings;

  const businessName = general.businessName || "Inmobiliaria";

  const phoneUrl = getPhoneUrl(contact.phone);

  const whatsappUrl = getWhatsAppUrl(
    contact.whatsapp,
    "Hola, quisiera recibir información sobre sus propiedades.",
  );

  const locationText = [location.city, location.province]
    .filter(Boolean)
    .join(", ");

  return (
    <footer className="bg-brand-primary text-white">
      {/* CONTENIDO PRINCIPAL */}

      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] lg:gap-8 lg:py-16 xl:px-8">
        {/* IDENTIDAD */}

        <div>
          <Link href="/" className="inline-flex items-center gap-3">
            {branding.logo.url ? (
              <div className="rounded-lg bg-white px-3 py-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={branding.logo.url}
                  alt={businessName}
                  className="h-12 max-w-48 object-contain"
                />
              </div>
            ) : (
              <>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10">
                  <Building2 size={27} />
                </div>

                <span className="text-lg font-bold">{businessName}</span>
              </>
            )}
          </Link>

          <p className="mt-5 max-w-sm text-sm leading-7 text-white/65">
            {general.description ||
              "Te acompañamos en cada etapa para encontrar la propiedad ideal."}
          </p>

          {general.slogan && (
            <p className="mt-3 text-sm font-medium text-brand-accent">
              {general.slogan}
            </p>
          )}

          {/* REDES SOCIALES */}

          <div className="mt-6 flex flex-wrap gap-3">
            {SOCIAL_NETWORKS.map((network) => {
              const url = social[network.key];

              if (!isValidExternalUrl(url)) {
                return null;
              }

              const Icon = network.icon;

              return (
                <a
                  key={network.key}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={network.label}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 transition-colors hover:bg-white/15 hover:text-white"
                >
                  <Icon size={16} />
                </a>
              );
            })}
          </div>
        </div>

        {/* PROPIEDADES */}

        <div>
          <h2 className="mb-6 text-sm font-semibold">Propiedades</h2>

          <div className="space-y-4">
            {propertyLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group flex items-center gap-2 text-sm text-white/65 transition-colors hover:text-white"
              >
                <ChevronRight
                  size={14}
                  className="shrink-0 text-brand-accent transition-transform group-hover:translate-x-1"
                />

                {item.label}
              </Link>
            ))}
          </div>
        </div>

        {/* INMOBILIARIA */}

        <div>
          <h2 className="mb-6 text-sm font-semibold">Inmobiliaria</h2>

          <div className="space-y-4">
            {companyLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group flex items-center gap-2 text-sm text-white/65 transition-colors hover:text-white"
              >
                <ChevronRight
                  size={14}
                  className="shrink-0 text-brand-accent transition-transform group-hover:translate-x-1"
                />

                {item.label}
              </Link>
            ))}
          </div>
        </div>

        {/* CONTACTO */}

        <div>
          <h2 className="mb-6 text-sm font-semibold">Contactanos</h2>

          <div className="space-y-5">
            {phoneUrl && (
              <a
                href={phoneUrl}
                onClick={() => {
                  void trackAnalyticsEvent({
                    event: "phone_click",
                    source: "footer",
                  });
                }}
                className="flex items-start gap-3 text-sm text-white/70 hover:text-white"
              >
                <Phone size={18} className="shrink-0 text-brand-accent" />

                <div>
                  <p className="mb-1 text-xs text-white/45">Teléfono</p>

                  {contact.phone}
                </div>
              </a>
            )}

            {whatsappUrl && (
              <a
                href={whatsappUrl}
                onClick={() => {
                  void trackAnalyticsEvent({
                    event: "whatsapp_click",
                    source: "footer",
                  });
                }}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3 text-sm text-white/70 hover:text-white"
              >
                <FaWhatsapp size={20} className="shrink-0 text-brand-accent" />

                <div>
                  <p className="mb-1 text-xs text-white/45">WhatsApp</p>

                  {contact.whatsapp}
                </div>
              </a>
            )}

            {contact.email && (
              <a
                href={`mailto:${contact.email}`}
                className="flex items-start gap-3 break-all text-sm text-white/70 hover:text-white"
              >
                <Mail size={18} className="shrink-0 text-brand-accent" />

                <div>
                  <p className="mb-1 text-xs text-white/45">
                    Correo electrónico
                  </p>

                  {contact.email}
                </div>
              </a>
            )}

            {locationText && (
              <div className="flex items-start gap-3 text-sm text-white/70">
                <MapPin size={18} className="shrink-0 text-brand-accent" />

                <div>
                  <p className="mb-1 text-xs text-white/45">Ubicación</p>

                  {locationText}
                </div>
              </div>
            )}
          </div>

          <Link
            href="/contacto"
            className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-brand-accent hover:underline"
          >
            Más información
            <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>

      {/* FOOTER INFERIOR */}

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 py-6 text-center sm:flex-row sm:text-left xl:px-8">
          <p className="text-xs text-white/50">
            © {businessName}. Todos los derechos reservados.
          </p>

          <p className="text-xs text-white/50">Servicios inmobiliarios</p>
        </div>
      </div>
    </footer>
  );
}
