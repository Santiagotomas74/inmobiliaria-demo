import {
  Eye,
  Users,
  MessageCircle,
  Phone,
  Download,
  FileText,
  Share2,
  Heart,
  Mail,
  ClipboardCheck,
  type LucideIcon,
} from "lucide-react";

import type { AnalyticsSummary } from "@/types/analytics";

import AnalyticsMetricCard from "./AnalyticsMetricCard";

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

type Props = {
  summary: AnalyticsSummary;

  previousSummary: AnalyticsSummary;

  propertyMode?: boolean;
};

type MetricConfig = {
  key: keyof AnalyticsSummary;

  title: string;

  description: string;

  icon: LucideIcon;

  iconClassName: string;
};

/* ========================================= */
/* INDICADORES                               */
/* ========================================= */

const METRICS: MetricConfig[] = [
  {
    key: "propertyViews",
    title: "Visitas a propiedades",
    description: "Visualizaciones de las fichas de propiedades.",
    icon: Eye,
    iconClassName: "bg-blue-50 text-blue-600",
  },

  {
    key: "uniqueSessions",
    title: "Sesiones registradas",
    description: "Identificadores de sesión con actividad registrada.",
    icon: Users,
    iconClassName: "bg-violet-50 text-violet-600",
  },

  {
    key: "whatsappClicks",
    title: "Clics en WhatsApp",
    description: "Interacciones con los botones de WhatsApp.",
    icon: MessageCircle,
    iconClassName: "bg-emerald-50 text-emerald-600",
  },

  {
    key: "contactsReceived",
    title: "Consultas recibidas",
    description: "Consultas enviadas desde el sitio web.",
    icon: Mail,
    iconClassName: "bg-cyan-50 text-cyan-600",
  },

  {
    key: "phoneClicks",
    title: "Clics en teléfono",
    description: "Interacciones con los enlaces telefónicos.",
    icon: Phone,
    iconClassName: "bg-indigo-50 text-indigo-600",
  },

  {
    key: "pdfDownloads",
    title: "Descargas PDF",
    description: "Solicitudes de descarga de fichas inmobiliarias.",
    icon: Download,
    iconClassName: "bg-orange-50 text-orange-600",
  },

  {
    key: "pdfViews",
    title: "Visualizaciones PDF",
    description: "Solicitudes de visualización de fichas PDF.",
    icon: FileText,
    iconClassName: "bg-amber-50 text-amber-600",
  },

  {
    key: "favoritesAdded",
    title: "Favoritos agregados",
    description: "Veces que se agregaron propiedades a favoritos.",
    icon: Heart,
    iconClassName: "bg-pink-50 text-pink-600",
  },

  {
    key: "propertyShares",
    title: "Propiedades compartidas",
    description: "Acciones de compartir publicaciones.",
    icon: Share2,
    iconClassName: "bg-purple-50 text-purple-600",
  },

  {
    key: "valuationsReceived",
    title: "Tasaciones recibidas",
    description: "Solicitudes de tasación enviadas desde la web.",
    icon: ClipboardCheck,
    iconClassName: "bg-teal-50 text-teal-600",
  },
];

/* ========================================= */
/* COMPONENTE                                */
/* ========================================= */
export default function AnalyticsSummaryCards({
  summary,
  previousSummary,
  propertyMode = false,
}: Props) {
  const metrics = METRICS.filter(
    (metric) => !propertyMode || metric.key !== "valuationsReceived",
  );

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-base font-semibold text-slate-800">
          {propertyMode ? "Resumen de la propiedad" : "Resumen general"}
        </h2>

        <p className="mt-1 text-xs text-slate-500">
          Principales indicadores del período seleccionado.
        </p>
      </div>

      <div
        className={`grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-3 ${
          propertyMode ? "2xl:grid-cols-3" : "2xl:grid-cols-5"
        }`}
      >
        {metrics.map((metric) => (
          <AnalyticsMetricCard
            key={metric.key}
            title={
              propertyMode && metric.key === "propertyViews"
                ? "Visitas a la propiedad"
                : metric.title
            }
            description={metric.description}
            value={summary[metric.key]}
            previousValue={previousSummary[metric.key]}
            icon={metric.icon}
            iconClassName={metric.iconClassName}
          />
        ))}
      </div>
    </section>
  );
}
