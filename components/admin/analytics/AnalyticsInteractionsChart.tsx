"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { MousePointerClick } from "lucide-react";

import type { AnalyticsSummary } from "@/types/analytics";

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

type Props = {
  summary: AnalyticsSummary;

  propertyMode?: boolean;
};

/* ========================================= */
/* COMPONENTE                                */
/* ========================================= */
export default function AnalyticsInteractionsChart({
  summary,
  propertyMode = false,
}: Props) {
  const data = [
    {
      name: "WhatsApp",
      total: summary.whatsappClicks,
      color: "#059669",
    },
    {
      name: "Teléfono",
      total: summary.phoneClicks,
      color: "#4f46e5",
    },
    {
      name: "Descargas PDF",
      total: summary.pdfDownloads,
      color: "#ea580c",
    },
    {
      name: "Vistas PDF",
      total: summary.pdfViews,
      color: "#d97706",
    },
    {
      name: "Favoritos",
      total: summary.favoritesAdded,
      color: "#db2777",
    },
    {
      name: "Compartidos",
      total: summary.propertyShares,
      color: "#7c3aed",
    },
    {
      name: "Consultas",
      total: summary.contactsReceived,
      color: "#0891b2",
    },
    {
      name: "Tasaciones",
      total: summary.valuationsReceived,
      color: "#0d9488",
    },
  ].filter((item) => !propertyMode || item.name !== "Tasaciones");

  return (
    <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      {/* ENCABEZADO */}

      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
          <MousePointerClick size={21} />
        </div>

        <div>
          <h2 className="text-sm font-semibold text-slate-800">
            Distribución de interacciones
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Acciones realizadas desde el sitio web.
          </p>
        </div>
      </div>

      {/* GRÁFICO */}

      <div className="mt-6 h-[350px] min-w-0 sm:h-[380px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{
              top: 5,
              right: 12,
              left: 0,
              bottom: 5,
            }}
          >
            <CartesianGrid
              stroke="#e2e8f0"
              strokeDasharray="4 4"
              horizontal={false}
            />

            <XAxis
              type="number"
              allowDecimals={false}
              axisLine={false}
              tickLine={false}
              tick={{
                fontSize: 10,
                fill: "#64748b",
              }}
            />

            <YAxis
              type="category"
              dataKey="name"
              width={95}
              axisLine={false}
              tickLine={false}
              tick={{
                fontSize: 11,
                fill: "#64748b",
              }}
            />

            <Tooltip
              cursor={{ fill: "#f8fafc" }}
              contentStyle={{
                borderRadius: 10,
                border: "1px solid #e2e8f0",
                fontSize: 12,
              }}
            />

            <Bar
              dataKey="total"
              name="Interacciones"
              radius={[0, 5, 5, 0]}
              maxBarSize={22}
              isAnimationActive={false}
            >
              {data.map((item) => (
                <Cell key={item.name} fill={item.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
