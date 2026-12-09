"use client";

import { CalendarDays, Clock3, CheckCircle2, XCircle } from "lucide-react";

import type { AgendaStats } from "@/types/agenda";

type Props = {
  stats: AgendaStats;
  loading: boolean;
};

export default function AgendaSummary({ stats, loading }: Props) {
  const cards = [
    {
      label: "Compromisos del mes",
      value: stats.total,
      description: "Total de compromisos registrados",
      icon: CalendarDays,
      style: "bg-blue-50 text-blue-600",
    },
    {
      label: "Pendientes",
      value: stats.pending,
      description: "Programados y confirmados",
      icon: Clock3,
      style: "bg-amber-50 text-amber-600",
    },
    {
      label: "Realizados",
      value: stats.completed,
      description: "Compromisos finalizados",
      icon: CheckCircle2,
      style: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Cancelados",
      value: stats.cancelled,
      description: "Compromisos cancelados",
      icon: XCircle,
      style: "bg-red-50 text-red-600",
    },
  ];

  return (
    <section
      aria-busy={loading}
      className="grid min-w-0 grid-cols-2 gap-3 xl:grid-cols-4"
    >
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <article
            key={card.label}
            className="min-w-0 rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs font-medium leading-snug text-slate-500">
                {card.label}
              </p>

              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${card.style}`}
              >
                <Icon size={18} />
              </div>
            </div>

            {loading ? (
              <div className="mt-2 h-8 w-12 animate-pulse rounded bg-slate-100" />
            ) : (
              <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900 sm:text-3xl">
                {card.value}
              </p>
            )}

            <p className="mt-2 text-[10px] leading-relaxed text-slate-400 sm:text-xs">
              {card.description}
            </p>
          </article>
        );
      })}
    </section>
  );
}
