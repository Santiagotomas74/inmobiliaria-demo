/* ========================================= */
/* ZONA HORARIA                              */
/* ========================================= */

export const AGENDA_TIMEZONE = "America/Argentina/Buenos_Aires";

/* ========================================= */
/* OBTENER FECHA LOCAL                       */
/* ========================================= */

export function getAgendaDateKey(date: Date | string = new Date()): string {
  const value = new Date(date);

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: AGENDA_TIMEZONE,

    year: "numeric",

    month: "2-digit",

    day: "2-digit",
  }).formatToParts(value);

  const year = parts.find((part) => part.type === "year")?.value;

  const month = parts.find((part) => part.type === "month")?.value;

  const day = parts.find((part) => part.type === "day")?.value;

  return `${year}-${month}-${day}`;
}

/* ========================================= */
/* OBTENER FECHA ACTUAL                      */
/* ========================================= */

export function getAgendaToday(): string {
  return getAgendaDateKey(new Date());
}

/* ========================================= */
/* SUMAR O RESTAR DÍAS                       */
/* ========================================= */

export function addAgendaDays(date: string, days: number): string {
  const value = new Date(`${date}T12:00:00Z`);

  value.setUTCDate(value.getUTCDate() + days);

  return value.toISOString().slice(0, 10);
}

/* ========================================= */
/* RANGO DE FECHAS                           */
/* ========================================= */

export function getAgendaDateRange(from: string, to: string) {
  const nextDay = addAgendaDays(to, 1);

  return {
    start: new Date(`${from}T00:00:00-03:00`),

    end: new Date(`${nextDay}T00:00:00-03:00`),
  };
}

/* ========================================= */
/* FORMATEAR HORARIO                         */
/* ========================================= */

export function formatAgendaTime(date: Date | string): string {
  return new Intl.DateTimeFormat("es-AR", {
    timeZone: AGENDA_TIMEZONE,

    hour: "2-digit",

    minute: "2-digit",

    hourCycle: "h23",
  }).format(new Date(date));
}

/* ========================================= */
/* FORMATEAR FECHA COMPLETA                  */
/* ========================================= */

export function formatAgendaDate(date: Date | string): string {
  return new Intl.DateTimeFormat("es-AR", {
    timeZone: AGENDA_TIMEZONE,

    weekday: "long",

    day: "numeric",

    month: "long",

    year: "numeric",
  }).format(new Date(date));
}

/* ========================================= */
/* CONVERTIR A DATETIME-LOCAL                */
/* ========================================= */

export function toAgendaLocalDateTime(date: Date | string | null): string {
  if (!date) return "";

  const value = new Date(date);

  return `${getAgendaDateKey(value)}T${formatAgendaTime(value)}`;
}

/* ========================================= */
/* CONVERTIR HORARIO LOCAL A ISO             */
/* ========================================= */

export function agendaLocalDateTimeToISO(value: string): string {
  return new Date(`${value}-03:00`).toISOString();
}
