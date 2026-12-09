import type {
  AgendaEvent,
  AgendaEventType,
  AgendaEventStatus,
  AgendaPriority,
} from "@/types/agenda";

import {
  House,
  Users,
  ClipboardList,
  FileSignature,
  CalendarDays,
  Bell,
  type LucideIcon,
} from "lucide-react";

/* ========================================= */
/* CONFIGURACIÓN                             */
/* ========================================= */

export const AGENDA_TIMEZONE = "America/Argentina/Buenos_Aires";

export const WEEK_DAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

/* ========================================= */
/* TIPOS DE EVENTOS                          */
/* ========================================= */

type AgendaTypeConfig = {
  label: string;
  icon: LucideIcon;
  color: string;
  background: string;
  border: string;
  dot: string;
};

const DEFAULT_TYPE_CONFIG: AgendaTypeConfig = {
  label: "Otro compromiso",
  icon: CalendarDays,
  color: "text-slate-600",
  background: "bg-slate-100",
  border: "border-slate-400",
  dot: "bg-slate-400",
};

export const AGENDA_TYPE_CONFIG: Record<AgendaEventType, AgendaTypeConfig> = {
  property_visit: {
    label: "Visita a propiedad",
    icon: House,
    color: "text-blue-600",
    background: "bg-blue-50",
    border: "border-blue-500",
    dot: "bg-blue-500",
  },

  valuation_visit: {
    label: "Visita para tasación",
    icon: ClipboardList,
    color: "text-violet-600",
    background: "bg-violet-50",
    border: "border-violet-500",
    dot: "bg-violet-500",
  },

  office_meeting: {
    label: "Reunión en oficina",
    icon: Users,
    color: "text-emerald-600",
    background: "bg-emerald-50",
    border: "border-emerald-500",
    dot: "bg-emerald-500",
  },

  document_signing: {
    label: "Firma de documentación",
    icon: FileSignature,
    color: "text-amber-600",
    background: "bg-amber-50",
    border: "border-amber-500",
    dot: "bg-amber-500",
  },

  reminder: {
    label: "Recordatorio",
    icon: Bell,
    color: "text-orange-600",
    background: "bg-orange-50",
    border: "border-orange-500",
    dot: "bg-orange-500",
  },

  other: DEFAULT_TYPE_CONFIG,
};

export function getAgendaTypeConfig(type: string): AgendaTypeConfig {
  return AGENDA_TYPE_CONFIG[type as AgendaEventType] ?? DEFAULT_TYPE_CONFIG;
}

/* ========================================= */
/* ESTADOS                                   */
/* ========================================= */

export const AGENDA_STATUS_LABELS: Record<AgendaEventStatus, string> = {
  scheduled: "Programado",
  confirmed: "Confirmado",
  completed: "Realizado",
  cancelled: "Cancelado",
};

export const AGENDA_STATUS_STYLES: Record<AgendaEventStatus, string> = {
  scheduled: "border-amber-200 bg-amber-50 text-amber-700",

  confirmed: "border-blue-200 bg-blue-50 text-blue-700",

  completed: "border-emerald-200 bg-emerald-50 text-emerald-700",

  cancelled: "border-red-200 bg-red-50 text-red-700",
};

/* ========================================= */
/* PRIORIDADES                               */
/* ========================================= */

export const AGENDA_PRIORITY_LABELS: Record<AgendaPriority, string> = {
  low: "Baja",
  normal: "Normal",
  high: "Alta",
};

export const AGENDA_PRIORITY_STYLES: Record<AgendaPriority, string> = {
  low: "bg-slate-100 text-slate-600",
  normal: "bg-blue-50 text-blue-600",
  high: "bg-red-50 text-red-600",
};

/* ========================================= */
/* ORIGEN                                    */
/* ========================================= */

export const AGENDA_SOURCE_LABELS: Record<string, string> = {
  manual: "Registro manual",
  contact: "Consulta vinculada",
  valuation: "Tasación vinculada",
};

/* ========================================= */
/* OBTENER FECHA EN ARGENTINA                */
/* ========================================= */

export function getDateKey(value: string | Date): string {
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }

  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: AGENDA_TIMEZONE,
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
/* FECHA ACTUAL                              */
/* ========================================= */

export function getTodayDateKey(): string {
  return getDateKey(new Date());
}

/* ========================================= */
/* FORMATEAR FECHA                           */
/* ========================================= */

export function formatAgendaDate(value: string): string {
  const date = new Date(
    /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00-03:00` : value,
  );

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  const formatted = new Intl.DateTimeFormat("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: AGENDA_TIMEZONE,
  }).format(date);

  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

/* ========================================= */
/* FORMATEAR HORA                            */
/* ========================================= */

export function formatAgendaTime(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "--:--";
  }

  return new Intl.DateTimeFormat("es-AR", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: AGENDA_TIMEZONE,
  }).format(date);
}

export function formatAgendaTimeRange(
  startDate: string,
  endDate?: string | null,
  allDay = false,
): string {
  if (allDay) {
    return "Todo el día";
  }

  const start = formatAgendaTime(startDate);

  if (!endDate) {
    return `${start} hs.`;
  }

  return `${start} - ${formatAgendaTime(endDate)} hs.`;
}

/* ========================================= */
/* MES DEL CALENDARIO                        */
/* ========================================= */

export type CalendarMonth = {
  year: number;
  month: number;
};

/* ========================================= */
/* DÍA DEL CALENDARIO                        */
/* ========================================= */

export type CalendarDay = {
  date: string;
  day: number;
  isCurrentMonth: boolean;
};

/* ========================================= */
/* CONSTRUIR FECHA                           */
/* ========================================= */

export function createDateKey(
  year: number,
  month: number,
  day: number,
): string {
  return [
    String(year).padStart(4, "0"),
    String(month + 1).padStart(2, "0"),
    String(day).padStart(2, "0"),
  ].join("-");
}

/* ========================================= */
/* OBTENER MES DESDE FECHA                   */
/* ========================================= */

export function getCalendarMonth(dateKey: string): CalendarMonth {
  const [year, month] = dateKey.split("-").map(Number);

  return {
    year,
    month: month - 1,
  };
}

/* ========================================= */
/* NOMBRE DEL MES                            */
/* ========================================= */

export function formatCalendarMonth(value: CalendarMonth): string {
  const date = new Date(Date.UTC(value.year, value.month, 15));

  const formatted = new Intl.DateTimeFormat("es-AR", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);

  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

/* ========================================= */
/* NAVEGAR ENTRE MESES                       */
/* ========================================= */

export function changeCalendarMonth(
  value: CalendarMonth,
  amount: number,
): CalendarMonth {
  const date = new Date(Date.UTC(value.year, value.month + amount, 1));

  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth(),
  };
}

/* ========================================= */
/* SUMAR DÍAS                                */
/* ========================================= */

export function addCalendarDays(dateKey: string, amount: number): string {
  const date = new Date(`${dateKey}T12:00:00Z`);

  date.setUTCDate(date.getUTCDate() + amount);

  return date.toISOString().slice(0, 10);
}

/* ========================================= */
/* RANGO DEL MES                             */
/* ========================================= */

export function getMonthRange(value: CalendarMonth) {
  const lastDay = new Date(
    Date.UTC(value.year, value.month + 1, 0),
  ).getUTCDate();

  return {
    from: createDateKey(value.year, value.month, 1),

    to: createDateKey(value.year, value.month, lastDay),
  };
}

/* ========================================= */
/* GENERAR DÍAS DEL CALENDARIO               */
/* ========================================= */

export function buildCalendarDays(value: CalendarMonth): CalendarDay[] {
  const firstDay = new Date(Date.UTC(value.year, value.month, 1));

  // Convertir domingo = 0 a lunes = 0.

  const offset = (firstDay.getUTCDay() + 6) % 7;

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(
      Date.UTC(value.year, value.month, index - offset + 1),
    );

    return {
      date: date.toISOString().slice(0, 10),

      day: date.getUTCDate(),

      isCurrentMonth:
        date.getUTCMonth() === value.month &&
        date.getUTCFullYear() === value.year,
    };
  });
}

/* ========================================= */
/* ORDENAR COMPROMISOS                       */
/* ========================================= */

export function sortAgendaEvents(events: AgendaEvent[]): AgendaEvent[] {
  return [...events].sort((first, second) => {
    if (first.allDay !== second.allDay) {
      return first.allDay ? -1 : 1;
    }

    return (
      new Date(first.startDate).getTime() - new Date(second.startDate).getTime()
    );
  });
}

/* ========================================= */
/* EVENTOS DE UN DÍA                         */
/* ========================================= */

export function getEventsForDate(
  events: AgendaEvent[],
  dateKey: string,
): AgendaEvent[] {
  const dayStart = new Date(`${dateKey}T00:00:00-03:00`).getTime();

  const dayEnd = new Date(
    `${addCalendarDays(dateKey, 1)}T00:00:00-03:00`,
  ).getTime();

  return sortAgendaEvents(
    events.filter((event) => {
      const start = new Date(event.startDate).getTime();

      if (!event.endDate) {
        return start >= dayStart && start < dayEnd;
      }

      const end = new Date(event.endDate).getTime();

      return start < dayEnd && end > dayStart;
    }),
  );
}

/* ========================================= */
/* AGRUPAR EVENTOS                           */
/* ========================================= */

export function groupAgendaEvents(
  events: AgendaEvent[],
  days: CalendarDay[],
): Map<string, AgendaEvent[]> {
  const grouped = new Map<string, AgendaEvent[]>();

  for (const day of days) {
    grouped.set(day.date, getEventsForDate(events, day.date));
  }

  return grouped;
}
