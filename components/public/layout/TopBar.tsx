"use client";

import { Phone, Mail, MapPin } from "lucide-react";

import { usePublicSettings } from "@/context/PublicSettingsContext";
import { trackAnalyticsEvent } from "@/services/analyticsService";

import {
  SOCIAL_NETWORKS,
  isValidExternalUrl,
  getPhoneUrl,
} from "../shared/publicUtils";

/* ========================================= */
/* COMPONENTE PRINCIPAL                      */
/* ========================================= */

export default function TopBar() {
  const settings = usePublicSettings();

  const { contact, social, location } = settings;

  const phoneUrl = getPhoneUrl(contact.phone);

  const socialLinks = SOCIAL_NETWORKS.filter((network) =>
    isValidExternalUrl(social[network.key]),
  );

  const locationText = [location.city, location.province]
    .filter(Boolean)
    .join(", ");

  const hasContent =
    phoneUrl || contact.email || locationText || socialLinks.length > 0;

  if (!hasContent) return null;

  return (
    <div className="hidden bg-brand-primary text-white lg:block">
      <div className="mx-auto flex min-h-10 max-w-7xl items-center justify-between gap-6 px-6 xl:px-8">
        {/* CONTACTO */}

        <div className="flex items-center gap-6">
          {phoneUrl && (
            <a
              href={phoneUrl}
              onClick={() => {
                void trackAnalyticsEvent({
                  event: "phone_click",
                  source: "navbar",
                });
              }}
              className="flex items-center gap-2 text-xs text-white/85 transition-colors hover:text-white"
            >
              <Phone size={13} />

              {contact.phone}
            </a>
          )}

          {contact.email && (
            <a
              href={`mailto:${contact.email}`}
              className="flex items-center gap-2 text-xs text-white/85 transition-colors hover:text-white"
            >
              <Mail size={14} />

              {contact.email}
            </a>
          )}
        </div>

        {/* UBICACIÓN Y REDES */}

        <div className="flex items-center gap-5">
          {locationText && (
            <div className="flex items-center gap-2 text-xs text-white/85">
              <MapPin size={14} />

              {locationText}
            </div>
          )}

          {socialLinks.length > 0 && (
            <div className="flex items-center gap-4 border-l border-white/20 pl-5">
              {socialLinks.map((network) => {
                const Icon = network.icon;

                return (
                  <a
                    key={network.key}
                    href={social[network.key]}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={network.label}
                    title={network.label}
                    className="text-white/80 transition-colors hover:text-brand-accent"
                  >
                    <Icon size={14} />
                  </a>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
