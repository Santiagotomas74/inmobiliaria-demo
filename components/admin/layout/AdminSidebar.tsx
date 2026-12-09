"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  Building2,
  PlusCircle,
  MapPinned,
  MessageSquare,
  ClipboardList,
  CalendarDays,
  ChartNoAxesCombined,
  Settings,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  X,
  type LucideIcon,
} from "lucide-react";

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

type MenuItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  exact?: boolean;
};

/* ========================================= */
/* MENÚ DE NAVEGACIÓN                        */
/* ========================================= */

const menu: {
  title: string;
  items: MenuItem[];
}[] = [
  {
    title: "GENERAL",
    items: [
      {
        label: "Dashboard",
        href: "/admin",
        icon: LayoutDashboard,
        exact: true,
      },
    ],
  },
  {
    title: "PROPIEDADES",
    items: [
      {
        label: "Propiedades",
        href: "/admin/propiedades",
        icon: Building2,
      },
      {
        label: "Nueva propiedad",
        href: "/admin/propiedades/nueva",
        icon: PlusCircle,
      },
      {
        label: "Mapa de propiedades",
        href: "/admin/mapa",
        icon: MapPinned,
      },
    ],
  },
  {
    title: "GESTIÓN COMERCIAL",
    items: [
      {
        label: "Consultas",
        href: "/admin/consultas",
        icon: MessageSquare,
      },
      {
        label: "Tasaciones",
        href: "/admin/tasaciones",
        icon: ClipboardList,
      },
      {
        label: "Agenda",
        href: "/admin/agenda",
        icon: CalendarDays,
      },
    ],
  },
  {
    title: "ANALÍTICA",
    items: [
      {
        label: "Estadísticas",
        href: "/admin/estadisticas",
        icon: ChartNoAxesCombined,
      },
    ],
  },
  {
    title: "SISTEMA",
    items: [
      {
        label: "Configuración",
        href: "/admin/configuracion",
        icon: Settings,
      },
    ],
  },
];

/* ========================================= */
/* PROPIEDADES                               */
/* ========================================= */

type Props = {
  collapsed: boolean;
  mobileOpen: boolean;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
};

/* ========================================= */
/* COMPONENTE PRINCIPAL                      */
/* ========================================= */

export default function AdminSidebar({
  collapsed,
  mobileOpen,
  onToggleCollapse,
  onCloseMobile,
}: Props) {
  const pathname = usePathname();

  /* ======================================= */
  /* DETECTAR RUTA ACTIVA                    */
  /* ======================================= */

  function isActive(item: MenuItem) {
    if (item.exact) {
      return pathname === item.href;
    }

    if (item.href === "/admin/propiedades") {
      return (
        pathname === item.href ||
        (pathname.startsWith(`${item.href}/`) &&
          !pathname.startsWith(`${item.href}/nueva`))
      );
    }

    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  }

  /* ======================================= */
  /* RENDERIZADO                             */
  /* ======================================= */

  return (
    <>
      {/* OVERLAY MOBILE */}

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      {/* SIDEBAR */}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          flex h-dvh w-64 shrink-0 flex-col
          bg-[#111c2e] text-slate-300
          transition-[width,transform] duration-300
          lg:static lg:z-auto lg:translate-x-0
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
          ${collapsed ? "lg:w-[76px]" : "lg:w-64"}
        `}
      >
        {/* LOGO */}

        <div
          className={`
            flex h-[72px] shrink-0 items-center
            border-b border-white/10 px-5
            ${collapsed ? "lg:justify-center lg:px-0" : ""}
          `}
        >
          <Link
            href="/admin"
            onClick={onCloseMobile}
            className="flex min-w-0 items-center gap-3"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Building2 size={23} />
            </div>

            <div className={`min-w-0 ${collapsed ? "lg:hidden" : ""}`}>
              <h1 className="truncate text-sm font-bold text-white">
                Inmobiliaria
              </h1>

              <p className="text-[11px] text-slate-400">
                Panel de administración
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Cerrar menú"
            className="ml-auto rounded-lg p-1.5 hover:bg-white/10 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* NAVEGACIÓN */}

        <nav
          aria-label="Navegación administrativa"
          className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-3 py-5"
        >
          {menu.map((section) => (
            <div key={section.title} className="mb-6 last:mb-0">
              <p
                className={`
                  mb-2 px-3 text-[10px] font-semibold
                  tracking-wider text-slate-500
                  ${collapsed ? "lg:hidden" : ""}
                `}
              >
                {section.title}
              </p>

              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;

                  const active = isActive(item);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      title={item.label}
                      aria-label={item.label}
                      aria-current={active ? "page" : undefined}
                      onClick={onCloseMobile}
                      className={`
                        flex min-h-10 items-center gap-3
                        rounded-lg px-3 py-2.5
                        text-[13px] font-medium
                        transition-colors
                        ${
                          active
                            ? "bg-blue-600 text-white"
                            : "text-slate-400 hover:bg-white/5 hover:text-white"
                        }
                        ${collapsed ? "lg:justify-center lg:px-0" : ""}
                      `}
                    >
                      <Icon size={18} className="shrink-0" />

                      <span
                        className={`
                          whitespace-nowrap
                          ${collapsed ? "lg:hidden" : ""}
                        `}
                      >
                        {item.label}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* PÁGINA PÚBLICA */}

        <div className="shrink-0 border-t border-white/10 p-3">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            title="Ver sitio web"
            aria-label="Ver sitio web"
            className={`
              flex items-center gap-3 rounded-lg
              px-3 py-3 text-sm text-slate-400
              transition-colors hover:bg-white/5 hover:text-white
              ${collapsed ? "lg:justify-center lg:px-0" : ""}
            `}
          >
            <ExternalLink size={18} className="shrink-0" />

            <span className={collapsed ? "lg:hidden" : ""}>Ver sitio web</span>
          </Link>
        </div>

        {/* ADMINISTRADOR */}

        <div className="shrink-0 border-t border-white/10 p-3">
          <div
            className={`
              flex items-center gap-3 rounded-lg p-2
              ${collapsed ? "lg:justify-center lg:px-0" : ""}
            `}
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-700 text-sm font-semibold text-white">
              A
            </div>

            <div className={`min-w-0 ${collapsed ? "lg:hidden" : ""}`}>
              <p className="truncate text-xs font-semibold text-white">
                Administrador
              </p>

              <p className="mt-0.5 text-[11px] text-slate-500">
                Acceso de demostración
              </p>
            </div>
          </div>
        </div>

        {/* CONTRAER SIDEBAR */}

        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? "Expandir menú" : "Contraer menú"}
          aria-expanded={!collapsed}
          className="
            hidden h-11 shrink-0 items-center justify-center
            gap-2 border-t border-white/10
            text-xs text-slate-400
            transition-colors hover:bg-white/5 hover:text-white
            lg:flex
          "
        >
          {collapsed ? (
            <ChevronRight size={18} />
          ) : (
            <>
              <ChevronLeft size={18} />
              Contraer menú
            </>
          )}
        </button>
      </aside>
    </>
  );
}
