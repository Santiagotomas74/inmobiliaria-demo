import type { AnalyticsPeriod } from "@/types/analytics";

/* ========================================= */
/* CONFIGURACIÓN                             */
/* ========================================= */

export const ANALYTICS_TIMEZONE = "America/Argentina/Buenos_Aires";

const DAY_MS = 24 * 60 * 60 * 1000;

// Argentina actualmente utiliza UTC-3.
const ARGENTINA_OFFSET_MS = 3 * 60 * 60 * 1000;

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

export interface AnalyticsDateRange {
  startDate: Date;
  endDate: Date;
  previousStartDate: Date;
  previousEndDate: Date;
  days: number;
}

/* ========================================= */
/* FORMATEAR FECHA LOCAL                     */
/* ========================================= */

export function formatAnalyticsDate(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: ANALYTICS_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;

  return `${year}-${month}-${day}`;
}

/* ========================================= */
/* INICIO DEL DÍA EN ARGENTINA               */
/* ========================================= */

export function getStartOfDay(date: Date): Date {
  const localDate = formatAnalyticsDate(date);

  return new Date(
    new Date(`${localDate}T00:00:00.000Z`).getTime() + ARGENTINA_OFFSET_MS,
  );
}

/* ========================================= */
/* DESPLAZAR DÍAS                            */
/* ========================================= */

export function addAnalyticsDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * DAY_MS);
}

/* ========================================= */
/* CALCULAR PERÍODO                          */
/* ========================================= */

export function getAnalyticsDateRange(
  period: AnalyticsPeriod,
  now: Date = new Date(),
): AnalyticsDateRange {
  const days = period === "today" ? 1 : Number(period);

  const today = getStartOfDay(now);

  const startDate = addAnalyticsDays(today, -(days - 1));

  const endDate = new Date(now.getTime());

  const previousStartDate = addAnalyticsDays(startDate, -days);

  const previousEndDate = addAnalyticsDays(endDate, -days);

  return {
    startDate,
    endDate,
    previousStartDate,
    previousEndDate,
    days,
  };
}

/* ========================================= */
/* GENERAR DÍAS DEL PERÍODO                  */
/* ========================================= */

export function getAnalyticsDays(startDate: Date, days: number): string[] {
  return Array.from({ length: days }, (_, index) =>
    formatAnalyticsDate(addAnalyticsDays(startDate, index)),
  );
}
