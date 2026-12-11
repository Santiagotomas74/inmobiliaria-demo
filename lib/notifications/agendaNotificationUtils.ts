import "server-only";

import type { AgendaEvent } from "@/types/agenda";

import { getAgendaDateKey, formatAgendaTime } from "@/lib/agenda/agendaDates";

/* ========================================= */
/* CONFIGURACIÓN                             */
/* ========================================= */

export const AGENDA_NOTIFICATION_CONFIG = {
  enabled: true,

  dailySummary: {
    enabled: true,

    hour: 6,

    minute: 0,
  },

  reminders: {
    enabled: true,

    minutes: 30,

    urgentMinutes: 5,
  },

  overdue: {
    enabled: true,

    defaultDurationMinutes: 60,
  },
} as const;

/* ========================================= */
/* CONSTANTES                                */
/* ========================================= */

export const MINUTE_MS = 60 * 1000;

/* ========================================= */
/* EVENTOS PENDIENTES                        */
/* ========================================= */

export function isPendingAgendaEvent(event: AgendaEvent): boolean {
  return event.status === "scheduled" || event.status === "confirmed";
}

/* ========================================= */
/* TIPOS DE EVENTOS                          */
/* ========================================= */

export function getAgendaEventLabel(event: AgendaEvent): string {
  switch (event.type) {
    case "property_visit":
      return "Visita a propiedad";

    case "office_meeting":
      return "Reunión en oficina";

    case "valuation_visit":
      return "Visita para tasación";

    case "document_signing":
      return "Firma de documentación";

    case "reminder":
      return "Recordatorio";

    default:
      return "Compromiso";
  }
}

/* ========================================= */
/* HORARIO LOCAL                             */
/* ========================================= */

export function getLocalMinutes(date: Date): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",

    minute: "2-digit",

    hourCycle: "h23",

    timeZone: "America/Argentina/Buenos_Aires",
  }).formatToParts(date);

  const hour = Number(parts.find((part) => part.type === "hour")?.value ?? 0);

  const minute = Number(
    parts.find((part) => part.type === "minute")?.value ?? 0,
  );

  return hour * 60 + minute;
}

/* ========================================= */
/* RESUMEN DIARIO                            */
/* ========================================= */

export function canGenerateDailySummary(now: Date): boolean {
  const config = AGENDA_NOTIFICATION_CONFIG.dailySummary;

  if (!config.enabled) return false;

  const scheduledMinutes = config.hour * 60 + config.minute;

  return getLocalMinutes(now) >= scheduledMinutes;
}

/* ========================================= */
/* MINUTOS RESTANTES                         */
/* ========================================= */

export function getMinutesUntilEvent(event: AgendaEvent, now: Date): number {
  const start = new Date(event.startDate).getTime();

  return (start - now.getTime()) / MINUTE_MS;
}

/* ========================================= */
/* FINALIZACIÓN DEL EVENTO                   */
/* ========================================= */

export function getAgendaEventEnd(event: AgendaEvent): Date {
  const start = new Date(event.startDate);

  if (event.endDate) {
    const end = new Date(event.endDate);

    if (!Number.isNaN(end.getTime()) && end > start) {
      return end;
    }
  }

  /* Eventos de día completo */

  if (event.allDay) {
    const dateKey = getAgendaDateKey(start);

    const end = new Date(`${dateKey}T00:00:00-03:00`);

    end.setTime(end.getTime() + 24 * 60 * MINUTE_MS);

    return end;
  }

  /* Duración estimada si no tiene hora final */

  return new Date(
    start.getTime() +
      AGENDA_NOTIFICATION_CONFIG.overdue.defaultDurationMinutes * MINUTE_MS,
  );
}

/* ========================================= */
/* EVENTO VENCIDO                            */
/* ========================================= */

export function isAgendaEventOverdue(event: AgendaEvent, now: Date): boolean {
  if (!isPendingAgendaEvent(event)) {
    return false;
  }

  const end = getAgendaEventEnd(event);

  return now.getTime() >= end.getTime();
}

/* ========================================= */
/* ENLACE AL EVENTO                          */
/* ========================================= */

export function getAgendaEventHref(event: AgendaEvent): string {
  const params = new URLSearchParams({
    date: getAgendaDateKey(event.startDate),

    event: event._id,
  });

  return `/admin/agenda?${params.toString()}`;
}

/* ========================================= */
/* CLAVE DE DEDUPLICACIÓN                    */
/* ========================================= */

export function getAgendaNotificationKey(
  event: AgendaEvent,

  kind: "reminder-30" | "reminder-5" | "overdue",
): string {
  const startDate = new Date(event.startDate).toISOString();

  if (kind === "overdue") {
    const endDate = getAgendaEventEnd(event).toISOString();

    return `agenda:${event._id}:${startDate}:${endDate}:${kind}`;
  }

  return `agenda:${event._id}:${startDate}:${kind}`;
}

/* ========================================= */
/* MENSAJE DEL RECORDATORIO                  */
/* ========================================= */

export function buildReminderMessage(
  event: AgendaEvent,

  minutes: number,
): string {
  const time = formatAgendaTime(event.startDate);

  const remaining = Math.max(1, Math.ceil(minutes));

  const parts = [
    `En ${remaining} ${
      remaining === 1 ? "minuto" : "minutos"
    } comienza: ${event.title}.`,

    `Horario: ${time} hs.`,
  ];

  if (event.clientName) {
    parts.push(`Cliente: ${event.clientName}.`);
  }

  if (event.location) {
    parts.push(`Ubicación: ${event.location}.`);
  }

  return parts.join(" ").slice(0, 1000);
}

/* ========================================= */
/* MENSAJE DE VENCIMIENTO                    */
/* ========================================= */

export function buildOverdueMessage(event: AgendaEvent): string {
  return (
    `El compromiso "${event.title}" ` +
    `superó su horario de finalización ` +
    `y todavía se encuentra pendiente. ` +
    `Revisá su estado en Agenda.`
  ).slice(0, 1000);
}

/* ========================================= */
/* MENSAJE DEL RESUMEN DIARIO                */
/* ========================================= */

export function buildDailySummaryMessage(events: AgendaEvent[]): string {
  const total = events.length;

  const header =
    total === 1
      ? "Tenés 1 compromiso pendiente para hoy."
      : `Tenés ${total} compromisos pendientes para hoy.`;

  const visibleEvents = events.slice(0, 5);

  const details = visibleEvents.map((event) => {
    const time = event.allDay
      ? "Todo el día"
      : `${formatAgendaTime(event.startDate)} hs.`;

    return `${time} - ${event.title}`;
  });

  if (total > visibleEvents.length) {
    details.push(`Y ${total - visibleEvents.length} compromisos más.`);
  }

  return [header, ...details].join("\n").slice(0, 1000);
}
