"use client";

import Link from "next/link";

import { usePathname } from "next/navigation";

import { useState, useEffect, startTransition } from "react";

import {
  Menu,
  ChevronRight,
  Home,
  Plus,
  CalendarDays,
  ExternalLink,
} from "lucide-react";

import NotificationBell from "@/components/admin/notifications/NotificationBell";

/* ========================================= */
/* ETIQUETAS DE RUTAS                        */
/* ========================================= */

const routeLabels: Record<string, string> = {
  admin: "Administración",
  propiedades: "Propiedades",
  nueva: "Nueva propiedad",
  editar: "Editar propiedad",
  mapa: "Mapa de propiedades",
  consultas: "Consultas",
  tasaciones: "Tasaciones",
  agenda: "Agenda",
  estadisticas: "Estadísticas",
  notificaciones: "Notificaciones",
  configuracion: "Configuración",
};

/* ========================================= */
/* PROPS                                     */
/* ========================================= */

type Props = {
  onOpenMobile: () => void;
};

/* ========================================= */
/* COMPONENTE                               */
/* ========================================= */

export default function AdminHeader({ onOpenMobile }: Props) {
  const pathname = usePathname();

  const segments = pathname.split("/").filter(Boolean);

  const breadcrumbs = segments
    .map((segment, index) => ({
      label: routeLabels[segment],

      href: `/${segments.slice(0, index + 1).join("/")}`,
    }))
    .filter((item) => Boolean(item.label));

  const [currentDate, setCurrentDate] = useState("");

  /* ======================================= */
  /* ACTUALIZAR FECHA                        */
  /* ======================================= */

  useEffect(() => {
    function updateDate() {
      const formattedDate = new Intl.DateTimeFormat("es-AR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "America/Argentina/Buenos_Aires",
      }).format(new Date());

      startTransition(() => {
        setCurrentDate(formattedDate);
      });
    }

    updateDate();

    const interval = setInterval(updateDate, 60000);

    return () => clearInterval(interval);
  }, []);

  return (
    <header
      className="
        sticky top-0 z-30 flex h-[64px]
        shrink-0 items-center
        justify-between gap-3
        border-b border-slate-200 bg-white
        px-3 sm:px-6
      "
    >
      {/* =================================== */}
      {/* SECCIÓN IZQUIERDA                   */}
      {/* =================================== */}

      <div
        className="
          flex min-w-0 items-center
          gap-2 sm:gap-3
        "
      >
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Abrir menú"
          className="
            shrink-0 rounded-lg
            border border-slate-200 p-2
            text-slate-600
            hover:bg-slate-50 lg:hidden
          "
        >
          <Menu size={20} />
        </button>

        {/* BREADCRUMBS */}

        <nav
          aria-label="Ruta de navegación"
          className="
            flex min-w-0 items-center
            gap-2 text-xs sm:text-sm
          "
        >
          <Link
            href="/admin"
            aria-label="Inicio administrativo"
            className="
              hidden text-slate-400
              hover:text-blue-600 sm:block
            "
          >
            <Home size={17} />
          </Link>

          {breadcrumbs.map((item, index) => {
            const last = index === breadcrumbs.length - 1;

            return (
              <div
                key={item.href}
                className="
                  flex min-w-0
                  items-center gap-2
                "
              >
                <ChevronRight
                  size={14}
                  className="
                    hidden shrink-0
                    text-slate-300 sm:block
                  "
                />

                {last ? (
                  <span
                    className="
                      truncate font-semibold
                      text-slate-800
                    "
                  >
                    {item.label}
                  </span>
                ) : (
                  <Link
                    href={item.href}
                    className="
                      hidden whitespace-nowrap
                      text-slate-500
                      hover:text-blue-600
                      md:block
                    "
                  >
                    {item.label}
                  </Link>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      {/* =================================== */}
      {/* SECCIÓN DERECHA                     */}
      {/* =================================== */}

      <div
        className="
          flex shrink-0 items-center
          gap-2 sm:gap-3
        "
      >
        {/* FECHA */}

        <div
          className="
            hidden items-center gap-2
            text-xs text-slate-500 2xl:flex
          "
        >
          <CalendarDays size={16} />

          <span>{currentDate}</span>
        </div>

        {/* VER SITIO */}

        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          title="Ver página pública"
          className="
            hidden items-center gap-2
            rounded-lg border
            border-slate-200 px-3 py-2
            text-xs font-medium
            text-slate-600
            transition-colors
            hover:bg-slate-50 sm:flex
          "
        >
          <ExternalLink size={15} />
          Ver sitio
        </Link>

        {/* ================================= */}
        {/* NOTIFICACIONES                    */}
        {/* ================================= */}

        <NotificationBell />

        {/* ================================= */}
        {/* NUEVA PROPIEDAD                   */}
        {/* ================================= */}

        <Link
          href="/admin/propiedades/nueva"
          className="
            flex items-center gap-2
            rounded-lg bg-blue-600
            px-3 py-2.5
            text-xs font-semibold text-white
            transition-colors
            hover:bg-blue-700
          "
        >
          <Plus size={16} />

          <span className="hidden sm:inline">Nueva propiedad</span>

          <span className="sm:hidden">Nueva</span>
        </Link>
      </div>
    </header>
  );
}
