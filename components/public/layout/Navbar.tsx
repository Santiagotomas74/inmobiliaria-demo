"use client";

import { useEffect, useState } from "react";

import Link from "next/link";

import { usePathname } from "next/navigation";

import {
  Building2,
  Heart,
  Menu,
  X,
  ChevronRight,
  ArrowUpRight,
  Phone,
  Mail,
} from "lucide-react";
import FavoritesCounter from "@/components/public/favorites/FavoritesCounter";

import { usePublicSettings } from "@/context/PublicSettingsContext";

import {
  PUBLIC_NAVIGATION,
  SOCIAL_NETWORKS,
  isActiveRoute,
  isValidExternalUrl,
  getPhoneUrl,
} from "../shared/publicUtils";

/* ========================================= */
/* COMPONENTE PRINCIPAL                      */
/* ========================================= */

export default function Navbar() {
  const pathname = usePathname();

  const settings = usePublicSettings();

  const [menuOpen, setMenuOpen] = useState(false);

  const { general, branding, contact, social } = settings;

  const businessName = general.businessName || "Inmobiliaria";

  const phoneUrl = getPhoneUrl(contact.phone);

  /* ========================================= */
  /* BLOQUEAR SCROLL DEL BODY                   */
  /* ========================================= */

  useEffect(() => {
    if (!menuOpen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    }

    function handleResize() {
      if (window.innerWidth >= 1024) {
        setMenuOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    window.addEventListener("resize", handleResize);

    return () => {
      document.body.style.overflow = previousOverflow;

      window.removeEventListener("keydown", handleKeyDown);

      window.removeEventListener("resize", handleResize);
    };
  }, [menuOpen]);

  /* ========================================= */
  /* RENDER                                    */
  /* ========================================= */

  return (
    <>
      <nav className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 shadow-sm backdrop-blur-xl">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:h-22 xl:px-8">
          {/* LOGOTIPO */}

          <Link
            href="/"
            onClick={() => setMenuOpen(false)}
            className="flex min-w-0 shrink-0 items-center gap-3"
          >
            {branding.logo.url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={branding.logo.url}
                alt={businessName}
                className="h-11 max-w-40 object-contain lg:h-14 lg:max-w-52"
              />
            ) : (
              <>
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-primary text-white">
                  <Building2 size={25} />
                </div>

                <div className="max-w-40 lg:max-w-52">
                  <p className="truncate text-base font-bold leading-tight text-brand-primary lg:text-lg">
                    {businessName}
                  </p>

                  <p className="mt-1 text-[9px] font-medium uppercase tracking-[0.22em] text-slate-500">
                    Propiedades
                  </p>
                </div>
              </>
            )}
          </Link>

          {/* NAVEGACIÓN DESKTOP */}

          <div className="hidden items-center gap-5 lg:flex xl:gap-7">
            {PUBLIC_NAVIGATION.map((item) => {
              const active = isActiveRoute(pathname, item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative whitespace-nowrap py-3 text-sm font-medium transition-colors ${
                    active
                      ? "text-brand-secondary"
                      : "text-slate-600 hover:text-brand-primary"
                  }`}
                >
                  {item.label}

                  {active && (
                    <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-brand-secondary" />
                  )}
                </Link>
              );
            })}
          </div>

          {/* ACCIONES */}

          <div className="flex shrink-0 items-center gap-2 lg:gap-3">
            {/* FAVORITOS */}

            <FavoritesCounter />

            {/* TASACIONES */}

            <Link
              href="/tasaciones"
              className="hidden items-center gap-2 whitespace-nowrap rounded-lg bg-brand-primary px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 lg:flex"
            >
              Tasaciones
              <ArrowUpRight size={16} />
            </Link>

            {/* MENÚ MÓVIL */}

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Abrir menú"
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-brand-primary transition-colors hover:bg-slate-100 lg:hidden"
            >
              <Menu size={26} />
            </button>
          </div>
        </div>
      </nav>

      {/* MENÚ MÓVIL */}

      {menuOpen && (
        <div className="fixed inset-0 z-100 lg:hidden">
          {/* OVERLAY */}

          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Cerrar menú"
            className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm"
          />

          {/* PANEL */}

          <aside
            id="mobile-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="Menú de navegación"
            className="absolute inset-y-0 right-0 flex w-[88%] max-w-sm flex-col bg-white shadow-2xl"
          >
            {/* ENCABEZADO */}

            <div className="flex items-center justify-between gap-3 border-b border-slate-100 p-5">
              <div className="min-w-0">
                <p className="truncate font-bold text-brand-primary">
                  {businessName}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Menú de navegación
                </p>
              </div>

              <button
                type="button"
                autoFocus
                onClick={() => setMenuOpen(false)}
                aria-label="Cerrar menú"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={24} />
              </button>
            </div>

            {/* ENLACES */}

            <div className="flex-1 overflow-y-auto p-5">
              <div className="space-y-2">
                {PUBLIC_NAVIGATION.map((item) => {
                  const active = isActiveRoute(pathname, item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center justify-between rounded-xl px-4 py-4 text-sm font-medium transition-colors ${
                        active
                          ? "bg-brand-primary/5 text-brand-primary"
                          : "text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {item.label}

                      <ChevronRight size={16} />
                    </Link>
                  );
                })}

                <Link
                  href="/favoritos"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-between rounded-xl px-4 py-4 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Mis favoritos
                  <Heart size={18} />
                </Link>
              </div>

              <Link
                href="/tasaciones"
                onClick={() => setMenuOpen(false)}
                className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-brand-primary px-5 py-4 text-sm font-semibold text-white"
              >
                Solicitar tasación
                <ArrowUpRight size={17} />
              </Link>
            </div>

            {/* CONTACTO */}

            <div className="space-y-4 border-t border-slate-100 bg-slate-50 p-6">
              {phoneUrl && (
                <a
                  href={phoneUrl}
                  className="flex items-center gap-3 text-sm text-slate-600"
                >
                  <Phone size={17} className="text-brand-secondary" />

                  {contact.phone}
                </a>
              )}

              {contact.email && (
                <a
                  href={`mailto:${contact.email}`}
                  className="flex items-center gap-3 break-all text-sm text-slate-600"
                >
                  <Mail size={17} className="shrink-0 text-brand-secondary" />

                  {contact.email}
                </a>
              )}

              <div className="flex flex-wrap items-center gap-3">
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
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-brand-primary hover:bg-slate-100"
                    >
                      <Icon size={17} />
                    </a>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
