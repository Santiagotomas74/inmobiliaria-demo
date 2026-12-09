"use client";

import { useId, useState } from "react";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { ChartNoAxesCombined } from "lucide-react";

import type { AnalyticsDailyActivity } from "@/types/analytics";

import { formatAnalyticsNumber, formatChartDate } from "./analyticsUtils";

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

type Props = {
  data: AnalyticsDailyActivity[];

  propertyMode?: boolean;
};

type ActivityKey = Exclude<keyof AnalyticsDailyActivity, "date">;

/* ========================================= */
/* MÉTRICAS                                  */
/* ========================================= */

const METRICS: {
  key: ActivityKey;
  label: string;
  color: string;
}[] = [
  {
    key: "propertyViews",
    label: "Visitas a propiedades",
    color: "#2563eb",
  },
  {
    key: "whatsappClicks",
    label: "Clics en WhatsApp",
    color: "#059669",
  },
  {
    key: "phoneClicks",
    label: "Clics en teléfono",
    color: "#4f46e5",
  },
  {
    key: "pdfDownloads",
    label: "Descargas PDF",
    color: "#ea580c",
  },
  {
    key: "pdfViews",
    label: "Visualizaciones PDF",
    color: "#d97706",
  },
  {
    key: "favoritesAdded",
    label: "Favoritos agregados",
    color: "#db2777",
  },
  {
    key: "propertyShares",
    label: "Propiedades compartidas",
    color: "#7c3aed",
  },
  {
    key: "contactsReceived",
    label: "Consultas recibidas",
    color: "#0891b2",
  },
  {
    key: "valuationsReceived",
    label: "Tasaciones recibidas",
    color: "#0d9488",
  },
];

/* ========================================= */
/* COMPONENTE                                */
/* ========================================= */
export default function AnalyticsActivityChart({
  data,
  propertyMode = false,
}: Props) {
  const gradientId = useId();

  const [metric, setMetric] = useState<ActivityKey>("propertyViews");

  const metrics = METRICS.filter(
    (item) => !propertyMode || item.key !== "valuationsReceived",
  );

  const selectedMetric =
    metrics.find((item) => item.key === metric) ?? METRICS[0];

  const activeMetric = selectedMetric.key;

  const total = data.reduce(
    (accumulator, item) => accumulator + (item[activeMetric] ?? 0),
    0,
  );

  return (
    <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      {/* ENCABEZADO */}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <ChartNoAxesCombined size={21} />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-800">
              Evolución de actividad
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Comportamiento diario de los visitantes.
            </p>
          </div>
        </div>

        <select
          aria-label="Métrica del gráfico"
          value={activeMetric}
          onChange={(event) => setMetric(event.target.value as ActivityKey)}
          className="h-9 max-w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none focus:border-blue-500"
        >
          {metrics.map((item) => (
            <option key={item.key} value={item.key}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      {/* TOTAL */}

      <div className="mb-5 mt-6">
        <p className="text-xs text-slate-500">{selectedMetric.label}</p>

        <p className="mt-1 text-3xl font-bold text-slate-900">
          {formatAnalyticsNumber(total)}
        </p>
      </div>

      {/* GRÁFICO */}

      <div className="h-[260px] min-w-0 sm:h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{
              top: 10,
              right: 12,
              left: -15,
              bottom: 0,
            }}
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stopColor={selectedMetric.color}
                  stopOpacity={0.25}
                />

                <stop
                  offset="100%"
                  stopColor={selectedMetric.color}
                  stopOpacity={0.01}
                />
              </linearGradient>
            </defs>

            <CartesianGrid
              stroke="#e2e8f0"
              strokeDasharray="4 4"
              vertical={false}
            />

            <XAxis
              dataKey="date"
              tickFormatter={formatChartDate}
              tick={{
                fontSize: 11,
                fill: "#64748b",
              }}
              axisLine={false}
              tickLine={false}
              minTickGap={25}
              tickMargin={10}
            />

            <YAxis
              allowDecimals={false}
              tick={{
                fontSize: 11,
                fill: "#64748b",
              }}
              axisLine={false}
              tickLine={false}
            />

            <Tooltip
              labelFormatter={(value) => formatChartDate(String(value))}
              contentStyle={{
                borderRadius: 10,
                border: "1px solid #e2e8f0",
                fontSize: 12,
                boxShadow: "0 4px 12px rgb(0 0 0 / 0.06)",
              }}
            />
            <Area
              type="monotone"
              dataKey={activeMetric}
              name={selectedMetric.label}
              stroke={selectedMetric.color}
              strokeWidth={2.5}
              fill={`url(#${gradientId})`}
              dot={data.length <= 7}
              activeDot={{ r: 5 }}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {total === 0 && (
        <p className="mt-4 text-center text-xs text-slate-400">
          No se registró actividad de este tipo durante el período.
        </p>
      )}
    </section>
  );
}
