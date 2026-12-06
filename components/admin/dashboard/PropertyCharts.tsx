"use client";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

import { ChartPie, MapPin, ChartNoAxesColumn } from "lucide-react";

import type { DashboardStats, DashboardDistribution } from "@/types/dashboard";

type Props = {
  stats: DashboardStats;
  byCity: DashboardDistribution[];
};

const COLORS = ["#2563eb", "#10b981", "#f59e0b"];

function EmptyChart() {
  return (
    <div className="flex h-[240px] flex-col items-center justify-center text-center">
      <div className="mb-3 rounded-full bg-slate-100 p-4">
        <ChartNoAxesColumn size={28} className="text-slate-400" />
      </div>

      <p className="text-sm font-medium text-slate-600">Todavía no hay datos</p>

      <p className="mt-1 text-xs text-slate-400">
        Los gráficos se actualizarán al cargar propiedades.
      </p>
    </div>
  );
}

export default function PropertyCharts({ stats, byCity }: Props) {
  const operations = [
    {
      name: "Venta",
      value: stats.forSale,
      color: COLORS[0],
    },
    {
      name: "Alquiler",
      value: stats.forRent,
      color: COLORS[1],
    },
    {
      name: "Alquiler temporario",
      value: stats.temporaryRent,
      color: COLORS[2],
    },
  ];

  const totalOperations = operations.reduce(
    (total, item) => total + item.value,
    0,
  );

  return (
    <div className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-2">
      {/* OPERACIONES */}

      <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-3">
          <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
            <ChartPie size={19} />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Distribución por operación
            </h2>

            <p className="mt-0.5 text-xs text-slate-500">
              Venta y alquiler de propiedades
            </p>
          </div>
        </div>

        {totalOperations === 0 ? (
          <EmptyChart />
        ) : (
          <>
            <div className="relative h-[200px] min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={operations}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={58}
                    outerRadius={85}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {operations.map((item) => (
                      <Cell key={item.name} fill={item.color} />
                    ))}
                  </Pie>

                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-slate-900">
                  {totalOperations}
                </span>

                <span className="text-xs text-slate-500">Propiedades</span>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-2">
              {operations.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center gap-2 text-xs text-slate-600"
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{
                      backgroundColor: item.color,
                    }}
                  />

                  {item.name}

                  <span className="font-semibold text-slate-800">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      {/* LOCALIDADES */}

      <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-3">
          <div className="rounded-lg bg-emerald-50 p-2.5 text-emerald-600">
            <MapPin size={19} />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Propiedades por localidad
            </h2>

            <p className="mt-0.5 text-xs text-slate-500">
              Distribución geográfica del catálogo
            </p>
          </div>
        </div>

        {byCity.length === 0 ? (
          <EmptyChart />
        ) : (
          <div className="h-[240px] min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={byCity}
                layout="vertical"
                margin={{
                  top: 10,
                  right: 15,
                  bottom: 0,
                  left: 5,
                }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                  stroke="#e2e8f0"
                />

                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={{ fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  type="category"
                  dataKey="name"
                  width={100}
                  tick={{ fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip />

                <Bar
                  dataKey="total"
                  name="Propiedades"
                  fill="#2563eb"
                  radius={[0, 5, 5, 0]}
                  maxBarSize={25}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>
    </div>
  );
}
