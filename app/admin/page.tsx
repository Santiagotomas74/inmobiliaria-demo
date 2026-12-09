"use client";

import Link from "next/link";

import { useCallback, useEffect, useState } from "react";

import {
  Building2,
  House,
  KeyRound,
  CircleCheck,
  Clock3,
  Star,
  Plus,
  MapPinned,
  MessageSquare,
  ClipboardList,
  CalendarDays,
  ArrowUpRight,
  RefreshCw,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import StatCard from "@/components/admin/dashboard/StatCard";
import PropertyCharts from "@/components/admin/dashboard/PropertyCharts";
import RecentProperties from "@/components/admin/dashboard/RecentProperties";
import DashboardAgenda from "@/components/admin/dashboard/DashboardAgenda";

import type { DashboardData, DashboardResponse } from "@/types/dashboard";

/* ========================================= */
/* ACCIONES RÁPIDAS                          */
/* ========================================= */

const quickActions = [
  {
    title: "Nueva propiedad",
    description: "Incorporar una propiedad al catálogo",
    href: "/admin/propiedades/nueva",
    icon: Plus,
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Mapa de propiedades",
    description: "Visualizar ubicaciones geográficas",
    href: "/admin/mapa",
    icon: MapPinned,
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    title: "Consultas",
    description: "Gestionar potenciales clientes",
    href: "/admin/consultas",
    icon: MessageSquare,
    color: "bg-violet-50 text-violet-600",
  },
  {
    title: "Tasaciones",
    description: "Administrar solicitudes de tasación",
    href: "/admin/tasaciones",
    icon: ClipboardList,
    color: "bg-amber-50 text-amber-600",
  },
  {
    title: "Agenda",
    description: "Gestionar visitas, reuniones y compromisos",
    href: "/admin/agenda",
    icon: CalendarDays,
    color: "bg-cyan-50 text-cyan-600",
  },
];

/* ========================================= */
/* SKELETON DE ESTADÍSTICAS                  */
/* ========================================= */

function DashboardStatsSkeleton() {
  return (
    <div
      aria-busy="true"
      className="grid animate-pulse grid-cols-2 gap-4 xl:grid-cols-3 2xl:grid-cols-6"
    >
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 sm:p-5"
        >
          <div className="h-3 w-24 max-w-full rounded bg-slate-200" />

          <div className="mt-4 h-7 w-12 rounded bg-slate-200" />

          <div className="mt-4 h-3 w-full rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

/* ========================================= */
/* SKELETON DE GRÁFICOS                      */
/* ========================================= */

function DashboardChartsSkeleton() {
  return (
    <div aria-busy="true" className="animate-pulse space-y-6">
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <div className="h-80 rounded-xl border border-slate-200 bg-white" />

        <div className="h-80 rounded-xl border border-slate-200 bg-white" />
      </div>

      <div className="h-64 rounded-xl border border-slate-200 bg-white" />
    </div>
  );
}

/* ========================================= */
/* DASHBOARD                                 */
/* ========================================= */

export default function AdminDashboardPage() {
  /* ======================================= */
  /* ESTADOS                                 */
  /* ======================================= */

  const [data, setData] = useState<DashboardData | null>(null);

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");

  const [agendaRefreshKey, setAgendaRefreshKey] = useState(0);

  /* ======================================= */
  /* OBTENER ESTADÍSTICAS                    */
  /* ======================================= */

  const fetchDashboard = useCallback(
    async (isRefresh = false, signal?: AbortSignal) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const response = await fetch("/api/dashboard", {
          cache: "no-store",
          signal,
        });

        const result: DashboardResponse = await response.json();

        if (!response.ok || !result.success || !result.data) {
          throw new Error(result.message ?? "No se pudo cargar el dashboard");
        }

        if (signal?.aborted) {
          return;
        }

        setData(result.data);
      } catch (error) {
        if (signal?.aborted) {
          return;
        }

        setError(
          error instanceof Error
            ? error.message
            : "Ocurrió un error inesperado",
        );
      } finally {
        if (!signal?.aborted) {
          setLoading(false);

          setRefreshing(false);
        }
      }
    },
    [],
  );

  /* ======================================= */
  /* CARGA INICIAL                           */
  /* ======================================= */

  useEffect(() => {
    const controller = new AbortController();

    const timeout = window.setTimeout(() => {
      void fetchDashboard(false, controller.signal);
    }, 0);

    return () => {
      window.clearTimeout(timeout);

      controller.abort();
    };
  }, [fetchDashboard]);

  /* ======================================= */
  /* ACTUALIZAR DASHBOARD Y AGENDA           */
  /* ======================================= */

  function handleRefresh() {
    if (loading || refreshing) {
      return;
    }

    setAgendaRefreshKey((previous) => previous + 1);

    void fetchDashboard(true);
  }

  /* ======================================= */
  /* RENDERIZADO                             */
  /* ======================================= */

  return (
    <div className="min-w-0 space-y-6">
      {/* =================================== */}
      {/* ENCABEZADO                          */}
      {/* =================================== */}

      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Dashboard
          </h1>

          <p className="mt-1.5 text-sm text-slate-500">
            Resumen general de tu actividad inmobiliaria.
          </p>
        </div>

        <button
          type="button"
          disabled={loading || refreshing}
          onClick={handleRefresh}
          className="
            flex items-center gap-2 rounded-lg
            border border-slate-200 bg-white
            px-4 py-2.5 text-xs font-medium
            text-slate-600 shadow-sm
            transition-colors hover:bg-slate-50
            disabled:cursor-not-allowed disabled:opacity-50
          "
        >
          <RefreshCw size={15} className={refreshing ? "animate-spin" : ""} />

          {refreshing ? "Actualizando..." : "Actualizar"}
        </button>
      </header>

      {/* =================================== */}
      {/* BIENVENIDA                          */}
      {/* =================================== */}

      <section
        className="
          relative overflow-hidden rounded-2xl
          bg-gradient-to-r from-[#111c2e] to-[#243b60]
          p-5 text-white sm:p-7
        "
      >
        <Building2
          size={210}
          strokeWidth={0.8}
          className="
            pointer-events-none absolute
            -bottom-16 right-0 rotate-12
            text-white/5 sm:right-10
          "
        />

        <div className="relative z-10">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-medium text-blue-100">
            <MapPinned size={13} />
            San Miguel, Buenos Aires
          </div>

          <h2 className="text-xl font-semibold sm:text-2xl">
            Bienvenido a tu panel inmobiliario
          </h2>

          <p className="mt-2 max-w-xl text-xs leading-relaxed text-slate-300 sm:text-sm">
            Administrá tus propiedades, gestioná consultas, organizá tus
            compromisos y mantené actualizado tu catálogo desde un único lugar.
          </p>

          {/* ACCIONES PRINCIPALES */}

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link
              href="/admin/propiedades/nueva"
              className="
                inline-flex items-center gap-2
                rounded-lg bg-blue-600 px-4 py-2.5
                text-xs font-semibold text-white
                transition-colors hover:bg-blue-500
              "
            >
              <Plus size={17} />
              Publicar propiedad
            </Link>

            <Link
              href="/admin/agenda"
              className="
                inline-flex items-center gap-2
                rounded-lg border border-white/20
                bg-white/10 px-4 py-2.5
                text-xs font-semibold text-white
                transition-colors hover:bg-white/20
              "
            >
              <CalendarDays size={16} />
              Ver agenda
            </Link>
          </div>
        </div>
      </section>

      {/* =================================== */}
      {/* ERROR                               */}
      {/* =================================== */}

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 p-4"
        >
          <div className="flex items-center gap-3">
            <AlertCircle size={21} className="shrink-0 text-red-600" />

            <div>
              <p className="text-sm font-semibold text-red-800">
                Error al cargar las estadísticas
              </p>

              <p className="mt-1 text-xs text-red-600">{error}</p>

              {data && (
                <p className="mt-1 text-xs text-red-600">
                  Se muestran los últimos datos obtenidos.
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={refreshing}
            onClick={() => void fetchDashboard(true)}
            className="flex items-center gap-2 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-700 disabled:opacity-50"
          >
            {refreshing && <LoaderCircle size={14} className="animate-spin" />}
            Reintentar
          </button>
        </div>
      )}

      {/* =================================== */}
      {/* CARGA DE ESTADÍSTICAS               */}
      {/* =================================== */}

      {loading && !data && <DashboardStatsSkeleton />}

      {/* =================================== */}
      {/* ESTADÍSTICAS GENERALES              */}
      {/* =================================== */}

      {data && (
        <div
          aria-busy={refreshing}
          className={`
            grid min-w-0 grid-cols-2 gap-4
            xl:grid-cols-3 2xl:grid-cols-6
            transition-opacity
            ${refreshing ? "opacity-60" : "opacity-100"}
          `}
        >
          <StatCard
            title="Total propiedades"
            value={data.stats.total}
            description="Propiedades registradas"
            icon={Building2}
            color="blue"
          />

          <StatCard
            title="En venta"
            value={data.stats.forSale}
            description="Operaciones de venta"
            icon={House}
            color="green"
          />

          <StatCard
            title="En alquiler"
            value={data.stats.forRent + data.stats.temporaryRent}
            description="Alquileres registrados"
            icon={KeyRound}
            color="purple"
          />

          <StatCard
            title="Disponibles"
            value={data.stats.available}
            description="Propiedades disponibles"
            icon={CircleCheck}
            color="green"
          />

          <StatCard
            title="Reservadas"
            value={data.stats.reserved}
            description="Propiedades con reserva"
            icon={Clock3}
            color="amber"
          />

          <StatCard
            title="Destacadas"
            value={data.stats.featured}
            description="Marcadas como destacadas"
            icon={Star}
            color="amber"
          />
        </div>
      )}

      {/* =================================== */}
      {/* AGENDA DEL DÍA                      */}
      {/* =================================== */}

      <DashboardAgenda key={agendaRefreshKey} />

      {/* =================================== */}
      {/* CARGA DE GRÁFICOS                   */}
      {/* =================================== */}

      {loading && !data && <DashboardChartsSkeleton />}

      {/* =================================== */}
      {/* GRÁFICOS                            */}
      {/* =================================== */}

      {data && (
        <div
          aria-busy={refreshing}
          className={`
            min-w-0 space-y-6 transition-opacity
            ${refreshing ? "opacity-60" : "opacity-100"}
          `}
        >
          <PropertyCharts stats={data.stats} byCity={data.byCity} />

          {/* PROPIEDADES RECIENTES */}

          <RecentProperties properties={data.recentProperties} />
        </div>
      )}

      {/* =================================== */}
      {/* ACCIONES RÁPIDAS                    */}
      {/* =================================== */}

      <section>
        <div className="mb-4">
          <h2 className="text-base font-semibold text-slate-900">
            Acciones rápidas
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Accedé a las principales herramientas del sistema.
          </p>
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
          {quickActions.map((action) => {
            const Icon = action.icon;

            return (
              <Link
                key={action.href}
                href={action.href}
                className="
                  group flex min-w-0 items-center gap-3
                  rounded-xl border border-slate-200
                  bg-white p-4 shadow-sm
                  transition-all
                  hover:border-blue-200 hover:shadow-md
                "
              >
                <div
                  className={`
                    flex h-11 w-11 shrink-0
                    items-center justify-center rounded-xl
                    ${action.color}
                  `}
                >
                  <Icon size={21} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-xs font-semibold text-slate-800 sm:text-sm">
                    {action.title}
                  </h3>

                  <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                    {action.description}
                  </p>
                </div>

                <ArrowUpRight
                  size={16}
                  className="shrink-0 text-slate-400 transition-colors group-hover:text-blue-600"
                />
              </Link>
            );
          })}
        </div>
      </section>

      {/* =================================== */}
      {/* FOOTER ADMINISTRATIVO               */}
      {/* =================================== */}

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 py-4 text-[11px] text-slate-400">
        <span>Sistema de gestión inmobiliaria</span>

        <span>Versión 1.0 — Demo</span>
      </footer>
    </div>
  );
}
