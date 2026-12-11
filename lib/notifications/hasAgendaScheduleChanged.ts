import "server-only";

import type { AgendaEvent } from "@/types/agenda";

import { isPendingAgendaEvent } from "./agendaNotificationUtils";

/* ========================================= */
/* NORMALIZAR FECHA                          */
/* ========================================= */

function normalizeDate(value: string | null | undefined): number | null {
  if (!value) {
    return null;
  }

  const timestamp = new Date(value).getTime();

  return Number.isFinite(timestamp) ? timestamp : null;
}

/* ========================================= */
/* DETECTAR CAMBIOS DE PROGRAMACIÓN          */
/* ========================================= */

export function hasAgendaScheduleChanged(
  previous: AgendaEvent | null,
  current: AgendaEvent | null,
): boolean {
  /* No existía un compromiso anterior */

  if (!previous) {
    return false;
  }

  /* El compromiso dejó de existir */

  if (!current) {
    return true;
  }

  /* Cambio entre pendiente y no pendiente */

  if (isPendingAgendaEvent(previous) !== isPendingAgendaEvent(current)) {
    return true;
  }

  /* Cambio de fecha u horario de inicio */

  if (normalizeDate(previous.startDate) !== normalizeDate(current.startDate)) {
    return true;
  }

  /* Cambio de horario de finalización */

  if (normalizeDate(previous.endDate) !== normalizeDate(current.endDate)) {
    return true;
  }

  /* Cambio de modalidad de día completo */

  if (previous.allDay !== current.allDay) {
    return true;
  }

  return false;
}
