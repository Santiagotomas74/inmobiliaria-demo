import {
  Target,
  MessageCircle,
  Mail,
  Heart,
  Phone,
  Download,
  Share2,
  Info,
  type LucideIcon,
} from "lucide-react";

import type { AnalyticsSummary } from "@/types/analytics";

import { formatAnalyticsNumber } from "./analyticsUtils";

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

type Props = {
  summary: AnalyticsSummary;
};

type ConversionMetric = {
  title: string;

  value: number;

  unit: string;

  icon: LucideIcon;

  iconClassName: string;
};

/* ========================================= */
/* CALCULAR RELACIÓN                         */
/* ========================================= */

function calculateRate(interactions: number, visits: number): number | null {
  if (visits <= 0) {
    return null;
  }

  return (interactions / visits) * 100;
}

/* ========================================= */
/* FORMATEAR PORCENTAJE                      */
/* ========================================= */

function formatRate(value: number | null): string {
  if (value === null) {
    return "—";
  }

  return `${new Intl.NumberFormat("es-AR", {
    maximumFractionDigits: 2,
  }).format(value)}%`;
}

/* ========================================= */
/* COMPONENTE PRINCIPAL                      */
/* ========================================= */

export default function AnalyticsConversion({ summary }: Props) {
  const visits = summary.propertyViews;

  const metrics: ConversionMetric[] = [
    {
      title: "WhatsApp por visita",
      value: summary.whatsappClicks,
      unit: "clics",
      icon: MessageCircle,
      iconClassName: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Consultas por visita",
      value: summary.contactsReceived,
      unit: "consultas",
      icon: Mail,
      iconClassName: "bg-cyan-50 text-cyan-600",
    },
    {
      title: "Favoritos por visita",
      value: summary.favoritesAdded,
      unit: "favoritos",
      icon: Heart,
      iconClassName: "bg-pink-50 text-pink-600",
    },
    {
      title: "Teléfono por visita",
      value: summary.phoneClicks,
      unit: "clics",
      icon: Phone,
      iconClassName: "bg-indigo-50 text-indigo-600",
    },
    {
      title: "Descargas PDF por visita",
      value: summary.pdfDownloads,
      unit: "descargas",
      icon: Download,
      iconClassName: "bg-orange-50 text-orange-600",
    },
    {
      title: "Compartidos por visita",
      value: summary.propertyShares,
      unit: "compartidos",
      icon: Share2,
      iconClassName: "bg-purple-50 text-purple-600",
    },
  ];

  return (
    <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      {/* ENCABEZADO */}

      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
          <Target size={21} />
        </div>

        <div>
          <h2 className="text-sm font-semibold text-slate-800">
            Indicadores de interés comercial
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Relación entre las interacciones y las visitas registradas.
          </p>
        </div>
      </div>

      {/* INDICADORES */}

      <div className="mt-5 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 xl:grid-cols-3">
        {metrics.map((metric) => {
          const Icon = metric.icon;

          const rate = calculateRate(metric.value, visits);

          return (
            <article
              key={metric.title}
              className="min-w-0 rounded-xl border border-slate-200 p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs font-medium leading-relaxed text-slate-600">
                  {metric.title}
                </p>

                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${metric.iconClassName}`}
                >
                  <Icon size={18} />
                </div>
              </div>

              <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                {formatRate(rate)}
              </p>

              <p className="mt-2 text-xs text-slate-500">
                {formatAnalyticsNumber(metric.value)} {metric.unit} /{" "}
                {formatAnalyticsNumber(visits)} visitas
              </p>

              {rate === null && (
                <p className="mt-2 text-[11px] text-slate-400">
                  Sin visitas suficientes para calcular.
                </p>
              )}
            </article>
          );
        })}
      </div>

      {/* INFORMACIÓN */}

      <div className="mt-5 flex items-start gap-2 rounded-lg bg-slate-50 p-3">
        <Info size={16} className="mt-0.5 shrink-0 text-slate-400" />

        <p className="text-[11px] leading-relaxed text-slate-500">
          Estos indicadores representan interacciones por cada 100 visitas. Una
          misma sesión puede generar varias interacciones, por lo que los
          valores pueden superar el 100%. No representan ventas, alquileres ni
          conversiones comerciales confirmadas.
        </p>
      </div>
    </section>
  );
}
