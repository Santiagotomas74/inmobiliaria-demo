import { TrendingUp, TrendingDown, Minus, type LucideIcon } from "lucide-react";

import {
  calculateVariation,
  formatAnalyticsNumber,
  formatVariation,
} from "./analyticsUtils";

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

type Props = {
  title: string;
  description?: string;

  value: number;
  previousValue: number;

  icon: LucideIcon;

  iconClassName: string;
};

/* ========================================= */
/* TARJETA                                   */
/* ========================================= */

export default function AnalyticsMetricCard({
  title,
  description,
  value,
  previousValue,
  icon: Icon,
  iconClassName,
}: Props) {
  const variation = calculateVariation(value, previousValue);

  const isPositive = variation !== null && variation > 0;

  const isNegative = variation !== null && variation < 0;

  const VariationIcon = isPositive
    ? TrendingUp
    : isNegative
      ? TrendingDown
      : Minus;

  const variationClass = isPositive
    ? "text-emerald-600"
    : isNegative
      ? "text-red-600"
      : "text-slate-500";

  return (
    <article className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:p-5">
      {/* ENCABEZADO */}

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium leading-relaxed text-slate-500 sm:text-sm">
            {title}
          </p>

          <p className="mt-2 break-all text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {formatAnalyticsNumber(value)}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-11 sm:w-11 ${iconClassName}`}
        >
          <Icon size={21} strokeWidth={1.8} />
        </div>
      </div>

      {/* COMPARACIÓN */}

      <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1">
        {variation === null ? (
          <span className="text-xs font-semibold text-blue-600">
            Nueva actividad
          </span>
        ) : (
          <span
            className={`inline-flex items-center gap-1 text-xs font-semibold ${variationClass}`}
          >
            <VariationIcon size={14} />

            {formatVariation(variation)}
          </span>
        )}

        <span className="text-[11px] text-slate-400">vs. período anterior</span>
      </div>

      {/* DESCRIPCIÓN */}

      {description && (
        <p className="mt-3 border-t border-slate-100 pt-3 text-[11px] leading-relaxed text-slate-400">
          {description}
        </p>
      )}
    </article>
  );
}
