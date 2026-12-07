import type { AnalyticsPeriod } from "@/types/analytics";

/* ========================================= */
/* PERÍODOS                                  */
/* ========================================= */

export const ANALYTICS_PERIOD_OPTIONS: {
  value: AnalyticsPeriod;
  label: string;
}[] = [
  {
    value: "today",
    label: "Hoy",
  },
  {
    value: "7",
    label: "Últimos 7 días",
  },
  {
    value: "30",
    label: "Últimos 30 días",
  },
  {
    value: "90",
    label: "Últimos 90 días",
  },
  {
    value: "365",
    label: "Últimos 365 días",
  },
];

/* ========================================= */
/* FORMATEAR NÚMEROS                         */
/* ========================================= */

export function formatAnalyticsNumber(value: number): string {
  return new Intl.NumberFormat("es-AR").format(value);
}

/* ========================================= */
/* FORMATEAR FECHA                           */
/* ========================================= */

export function formatAnalyticsDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "America/Argentina/Buenos_Aires",
  }).format(date);
}

/* ========================================= */
/* FORMATEAR FECHA DE GRÁFICO                */
/* ========================================= */

export function formatChartDate(value: string): string {
  const [year, month, day] = value.split("-");

  if (!year || !month || !day) {
    return value;
  }

  return `${day}/${month}`;
}

/* ========================================= */
/* VARIACIÓN PORCENTUAL                      */
/* ========================================= */

export function calculateVariation(
  current: number,
  previous: number,
): number | null {
  if (previous === 0) {
    return current === 0 ? 0 : null;
  }

  return ((current - previous) / previous) * 100;
}

/* ========================================= */
/* FORMATEAR PORCENTAJE                      */
/* ========================================= */

export function formatVariation(value: number): string {
  const formatted = new Intl.NumberFormat("es-AR", {
    maximumFractionDigits: 1,
  }).format(value);

  return `${value > 0 ? "+" : ""}${formatted}%`;
}

/* ========================================= */
/* OPERACIONES                               */
/* ========================================= */

export const ANALYTICS_OPERATION_LABELS: Record<string, string> = {
  venta: "Venta",
  alquiler: "Alquiler",
  alquiler_temporario: "Alquiler temporario",
};
