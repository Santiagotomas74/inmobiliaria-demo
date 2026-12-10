import {
  Bell,
  MessageSquare,
  ClipboardList,
  CalendarClock,
  CalendarX,
  type LucideIcon,
} from "lucide-react";

import type {
  NotificationType,
  NotificationModule,
  NotificationPriority,
} from "@/types/notification";

/* ========================================= */
/* CONFIGURACIÓN VISUAL                      */
/* ========================================= */

type NotificationConfig = {
  icon: LucideIcon;
  color: string;
  background: string;
  label: string;
};

export const NOTIFICATION_CONFIG: Record<NotificationType, NotificationConfig> =
  {
    new_contact: {
      icon: MessageSquare,
      color: "text-blue-600",
      background: "bg-blue-50",
      label: "Nueva consulta",
    },

    new_valuation: {
      icon: ClipboardList,
      color: "text-violet-600",
      background: "bg-violet-50",
      label: "Nueva tasación",
    },

    agenda_reminder: {
      icon: CalendarClock,
      color: "text-amber-600",
      background: "bg-amber-50",
      label: "Recordatorio",
    },

    agenda_overdue: {
      icon: CalendarX,
      color: "text-red-600",
      background: "bg-red-50",
      label: "Compromiso vencido",
    },

    system: {
      icon: Bell,
      color: "text-slate-600",
      background: "bg-slate-100",
      label: "Sistema",
    },
  };

/* ========================================= */
/* MÓDULOS                                   */
/* ========================================= */

export const NOTIFICATION_MODULE_LABELS: Record<NotificationModule, string> = {
  contacts: "Consultas",
  valuations: "Tasaciones",
  agenda: "Agenda",
  system: "Sistema",
};

/* ========================================= */
/* PRIORIDADES                               */
/* ========================================= */

export const NOTIFICATION_PRIORITY_LABELS: Record<
  NotificationPriority,
  string
> = {
  low: "Baja",
  normal: "Normal",
  high: "Alta",
};

/* ========================================= */
/* OBTENER CONFIGURACIÓN                     */
/* ========================================= */

export function getNotificationConfig(
  type: NotificationType,
): NotificationConfig {
  return NOTIFICATION_CONFIG[type] ?? NOTIFICATION_CONFIG.system;
}

/* ========================================= */
/* FORMATEAR FECHA                           */
/* ========================================= */

export function formatNotificationDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Fecha no disponible";
  }

  return new Intl.DateTimeFormat("es-AR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Argentina/Buenos_Aires",
  }).format(date);
}

/* ========================================= */
/* TIEMPO RELATIVO                           */
/* ========================================= */

export function formatNotificationTime(value: string, now: number): string {
  const timestamp = new Date(value).getTime();

  if (Number.isNaN(timestamp)) {
    return "Fecha no disponible";
  }

  const difference = Math.max(0, now - timestamp);

  const minutes = Math.floor(difference / 60000);

  const hours = Math.floor(minutes / 60);

  const days = Math.floor(hours / 24);

  if (minutes < 1) {
    return "Ahora";
  }

  if (minutes === 1) {
    return "Hace 1 minuto";
  }

  if (minutes < 60) {
    return `Hace ${minutes} minutos`;
  }

  if (hours === 1) {
    return "Hace 1 hora";
  }

  if (hours < 24) {
    return `Hace ${hours} horas`;
  }

  if (days === 1) {
    return "Hace 1 día";
  }

  if (days < 7) {
    return `Hace ${days} días`;
  }

  return formatNotificationDate(value);
}
