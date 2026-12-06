"use client";

import dynamic from "next/dynamic";

import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Navigation,
  Building2,
  LoaderCircle,
} from "lucide-react";

import { usePublicSettings } from "@/context/PublicSettingsContext";

/* ========================================= */
/* MAPA SIN SSR                              */
/* ========================================= */

const InstitutionalOfficeMap = dynamic(
  () => import("./InstitutionalOfficeMap"),
  {
    ssr: false,

    loading: () => (
      <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-slate-100">
        <LoaderCircle size={30} className="animate-spin text-brand-primary" />

        <span className="text-sm text-slate-500">Cargando mapa...</span>
      </div>
    ),
  },
);

/* ========================================= */
/* COMPONENTE                                */
/* ========================================= */

export default function InstitutionalOffice() {
  const settings = usePublicSettings();

  const { general, branding, contact, location } = settings;

  const coordinates = location.officeLocation;

  const hasCoordinates =
    coordinates !== null &&
    coordinates !== undefined &&
    Number.isFinite(coordinates.lat) &&
    Number.isFinite(coordinates.lng) &&
    Math.abs(coordinates.lat) <= 90 &&
    Math.abs(coordinates.lng) <= 180;

  const address = [contact.address, location.city, location.province]
    .filter(Boolean)
    .join(", ");

  const phoneNumber = contact.phone.replace(/[^\d+]/g, "");

  const secondaryPhoneNumber = contact.secondaryPhone.replace(/[^\d+]/g, "");

  const mapsUrl = hasCoordinates
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
        `${coordinates.lat},${coordinates.lng}`,
      )}`
    : contact.address.trim()
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          address,
        )}`
      : "";

  const hasOfficeInformation =
    Boolean(
      contact.address ||
      contact.phone ||
      contact.secondaryPhone ||
      contact.email ||
      contact.businessHours,
    ) || hasCoordinates;

  if (!hasOfficeInformation) {
    return null;
  }

  return (
    <section
      id="nuestra-oficina"
      className="scroll-mt-28 bg-white py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="grid items-center gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
          {/* INFORMACIÓN */}

          <div className="min-w-0">
            <span className="text-xs font-semibold uppercase tracking-widest text-brand-secondary">
              Encontranos
            </span>

            <h2 className="mt-3 text-3xl font-bold text-brand-primary sm:text-4xl">
              Nuestra oficina
            </h2>

            <p className="mt-4 text-base leading-relaxed text-slate-500">
              Conocé nuestros canales de atención y dónde encontrarnos.
            </p>

            <div className="mt-8 space-y-6">
              {/* DIRECCIÓN */}

              {address && (
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-primary/5 text-brand-primary">
                    <MapPin size={22} />
                  </div>

                  <div>
                    <h3 className="font-semibold text-slate-900">Dirección</h3>

                    <p className="mt-1 break-words text-sm leading-relaxed text-slate-600">
                      {address}
                    </p>
                  </div>
                </div>
              )}

              {/* TELÉFONOS */}

              {(contact.phone || contact.secondaryPhone) && (
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-primary/5 text-brand-primary">
                    <Phone size={21} />
                  </div>

                  <div>
                    <h3 className="font-semibold text-slate-900">Teléfonos</h3>

                    <div className="mt-1 flex flex-col gap-1">
                      {contact.phone && (
                        <a
                          href={`tel:${phoneNumber}`}
                          className="text-sm text-slate-600 hover:text-brand-secondary"
                        >
                          {contact.phone}
                        </a>
                      )}

                      {contact.secondaryPhone && (
                        <a
                          href={`tel:${secondaryPhoneNumber}`}
                          className="text-sm text-slate-600 hover:text-brand-secondary"
                        >
                          {contact.secondaryPhone}
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* CORREO */}

              {contact.email && (
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-primary/5 text-brand-primary">
                    <Mail size={22} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="font-semibold text-slate-900">
                      Correo electrónico
                    </h3>

                    <a
                      href={`mailto:${contact.email}`}
                      className="mt-1 block break-all text-sm text-slate-600 hover:text-brand-secondary"
                    >
                      {contact.email}
                    </a>
                  </div>
                </div>
              )}

              {/* HORARIOS */}

              {contact.businessHours && (
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-primary/5 text-brand-primary">
                    <Clock size={22} />
                  </div>

                  <div>
                    <h3 className="font-semibold text-slate-900">
                      Horarios de atención
                    </h3>

                    <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                      {contact.businessHours}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* CÓMO LLEGAR */}

            {mapsUrl && (
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-brand-primary px-6 py-3.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
              >
                <Navigation size={17} />
                Cómo llegar
              </a>
            )}
          </div>

          {/* MAPA */}

          <div className="relative isolate h-[350px] overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 shadow-sm sm:h-[430px]">
            {hasCoordinates ? (
              <InstitutionalOfficeMap
                lat={coordinates.lat}
                lng={coordinates.lng}
                businessName={general.businessName}
                address={address}
                primaryColor={branding.primaryColor}
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white text-brand-primary shadow-sm">
                  <Building2 size={36} />
                </div>

                <h3 className="text-lg font-semibold text-brand-primary">
                  {general.businessName}
                </h3>

                <p className="max-w-xs text-sm leading-relaxed text-slate-500">
                  {address || "Consultanos para conocer nuestra ubicación."}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
