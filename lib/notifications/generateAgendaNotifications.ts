import "server-only";

import Notification from "@/models/Notification";

import { getAgendaEvents } from "@/lib/agenda/getAgendaEvents";

import { getAgendaDateKey, addAgendaDays } from "@/lib/agenda/agendaDates";

import { createNotification } from "./createNotification";

import type { CreateNotificationInput } from "@/types/notification";

import {
  AGENDA_NOTIFICATION_CONFIG,
  isPendingAgendaEvent,
  getAgendaEventLabel,
  canGenerateDailySummary,
  getMinutesUntilEvent,
  isAgendaEventOverdue,
  getAgendaEventHref,
  getAgendaNotificationKey,
  buildReminderMessage,
  buildOverdueMessage,
  buildDailySummaryMessage,
} from "./agendaNotificationUtils";

/* ========================================= */
/* CONFIGURACIÓN DE SINCRONIZACIÓN           */
/* ========================================= */

const SYNC_INTERVAL = 30 * 1000;

const OVERDUE_LOOKBACK_DAYS = 7;

const NOTIFICATION_BATCH_SIZE = 10;

/* ========================================= */
/* CONTROL DE EJECUCIONES                    */
/* ========================================= */

let lastSyncAt = 0;

let runningSync: Promise<void> | null = null;

/* ========================================= */
/* GENERAR NOTIFICACIONES                    */
/* ========================================= */

async function runAgendaNotificationSync(): Promise<void> {
  const config = AGENDA_NOTIFICATION_CONFIG;

  /* ======================================= */
  /* VERIFICAR CONFIGURACIÓN                 */
  /* ======================================= */

  if (!config.enabled) {
    return;
  }

  /* ======================================= */
  /* FECHAS DE CONSULTA                      */
  /* ======================================= */

  const now = new Date();

  const today = getAgendaDateKey(now);

  const from = addAgendaDays(today, -OVERDUE_LOOKBACK_DAYS);

  const tomorrow = addAgendaDays(today, 1);

  /* ======================================= */
  /* OBTENER EVENTOS                         */
  /* ======================================= */

  const { events } = await getAgendaEvents({
    from,

    to: tomorrow,
  });

  /* ======================================= */
  /* FILTRAR COMPROMISOS PENDIENTES          */
  /* ======================================= */

  const pendingEvents = events.filter(isPendingAgendaEvent);

  if (pendingEvents.length === 0) {
    return;
  }
  /* ======================================= */
  /* DEBUG TEMPORAL DE TASACIONES            */
  /* ======================================= */

  /* ======================================= */
  /* NOTIFICACIONES A GENERAR                */
  /* ======================================= */

  const notifications: CreateNotificationInput[] = [];

  /* ======================================= */
  /* RESUMEN DIARIO                          */
  /* ======================================= */

  if (canGenerateDailySummary(now)) {
    const todayEvents = pendingEvents.filter(
      (event) =>
        getAgendaDateKey(event.startDate) === today &&
        !isAgendaEventOverdue(event, now),
    );

    if (todayEvents.length > 0) {
      notifications.push({
        type: "agenda_reminder",

        module: "agenda",

        title: "Tu agenda de hoy",

        message: buildDailySummaryMessage(todayEvents),

        entityId: null,

        href: `/admin/agenda?date=${today}`,

        priority: "normal",

        deduplicationKey: `agenda:daily-summary:${today}`,
      });
    }
  }

  /* ======================================= */
  /* RECORRER EVENTOS PENDIENTES             */
  /* ======================================= */

  for (const event of pendingEvents) {
    /* ===================================== */
    /* CALCULAR TIEMPO RESTANTE              */
    /* ===================================== */

    const minutes = getMinutesUntilEvent(event, now);

    if (!Number.isFinite(minutes)) {
      continue;
    }

    /* ===================================== */
    /* INFORMACIÓN DEL COMPROMISO            */
    /* ===================================== */

    const label = getAgendaEventLabel(event);

    const href = getAgendaEventHref(event);

    /* ===================================== */
    /* RECORDATORIOS ANTICIPADOS             */
    /* ===================================== */

    if (config.reminders.enabled && !event.allDay && minutes > 0) {
      /* =================================== */
      /* RECORDATORIO URGENTE                */
      /* =================================== */

      if (minutes <= config.reminders.urgentMinutes) {
        notifications.push({
          type: "agenda_reminder",

          module: "agenda",

          title: `${label} por comenzar`,

          message: buildReminderMessage(event, minutes),

          entityId: event._id,

          href,

          priority: "high",

          deduplicationKey: getAgendaNotificationKey(event, "reminder-5"),
        });
      } else if (minutes <= config.reminders.minutes) {
        /* =================================== */
        /* RECORDATORIO NORMAL                 */
        /* =================================== */
        notifications.push({
          type: "agenda_reminder",

          module: "agenda",

          title: `Próximo compromiso: ${label}`,

          message: buildReminderMessage(event, minutes),

          entityId: event._id,

          href,

          priority: "normal",

          deduplicationKey: getAgendaNotificationKey(event, "reminder-30"),
        });
      }
    }

    /* ===================================== */
    /* COMPROMISOS VENCIDOS                  */
    /* ===================================== */

    if (config.overdue.enabled && isAgendaEventOverdue(event, now)) {
      notifications.push({
        type: "agenda_overdue",

        module: "agenda",

        title: "Compromiso pendiente vencido",

        message: buildOverdueMessage(event),

        entityId: event._id,

        href,

        priority: "high",

        deduplicationKey: getAgendaNotificationKey(event, "overdue"),
      });
    }
  }

  /* ======================================= */
  /* VERIFICAR NOTIFICACIONES GENERADAS      */
  /* ======================================= */

  if (notifications.length === 0) {
    return;
  }

  /* ======================================= */
  /* ELIMINAR DUPLICADOS EN MEMORIA          */
  /* ======================================= */

  const uniqueNotifications = Array.from(
    new Map(
      notifications.map((notification) => [
        notification.deduplicationKey,
        notification,
      ]),
    ).values(),
  );

  /* ======================================= */
  /* OBTENER CLAVES DE DEDUPLICACIÓN         */
  /* ======================================= */

  const deduplicationKeys = uniqueNotifications.map(
    (notification) => notification.deduplicationKey,
  );

  /* ======================================= */
  /* CONSULTAR NOTIFICACIONES EXISTENTES    */
  /* ======================================= */

  const existingNotifications = await Notification.find({
    deduplicationKey: {
      $in: deduplicationKeys,
    },
  })
    .select("deduplicationKey -_id")
    .lean()
    .exec();

  /* ======================================= */
  /* CONSTRUIR CONJUNTO DE CLAVES            */
  /* ======================================= */

  const existingKeys = new Set(
    existingNotifications.map((notification) => notification.deduplicationKey),
  );

  /* ======================================= */
  /* FILTRAR NOTIFICACIONES NUEVAS           */
  /* ======================================= */

  const newNotifications = uniqueNotifications.filter(
    (notification) => !existingKeys.has(notification.deduplicationKey),
  );

  /* ======================================= */
  /* EVITAR ESCRITURAS INNECESARIAS          */
  /* ======================================= */

  if (newNotifications.length === 0) {
    return;
  }

  /* ======================================= */
  /* GUARDAR NOTIFICACIONES POR LOTES        */
  /* ======================================= */

  let failedNotifications = 0;

  for (
    let index = 0;
    index < newNotifications.length;
    index += NOTIFICATION_BATCH_SIZE
  ) {
    const batch = newNotifications.slice(
      index,
      index + NOTIFICATION_BATCH_SIZE,
    );

    const results = await Promise.allSettled(
      batch.map((notification) => createNotification(notification)),
    );

    /* ===================================== */
    /* VERIFICAR RESULTADOS                  */
    /* ===================================== */

    for (const result of results) {
      if (result.status === "rejected" || !result.value) {
        failedNotifications++;
      }
    }
  }

  /* ======================================= */
  /* CONTROL DE ERRORES                      */
  /* ======================================= */

  if (failedNotifications > 0) {
    console.error(
      `No se pudieron guardar ${failedNotifications} notificaciones de Agenda`,
    );
  }
}

/* ========================================= */
/* SINCRONIZACIÓN PÚBLICA                    */
/* ========================================= */

export async function generateAgendaNotifications(): Promise<void> {
  /* ======================================= */
  /* REUTILIZAR SINCRONIZACIÓN EN CURSO      */
  /* ======================================= */

  if (runningSync) {
    await runningSync;

    return;
  }

  /* ======================================= */
  /* CONTROLAR FRECUENCIA DE EJECUCIÓN       */
  /* ======================================= */

  const now = Date.now();

  if (now - lastSyncAt < SYNC_INTERVAL) {
    return;
  }

  /* ======================================= */
  /* EJECUTAR SINCRONIZACIÓN                 */
  /* ======================================= */

  runningSync = (async () => {
    try {
      await runAgendaNotificationSync();

      /* =================================== */
      /* REGISTRAR ÚLTIMA SINCRONIZACIÓN     */
      /* =================================== */

      lastSyncAt = Date.now();
    } catch (error) {
      console.error(
        "Error al sincronizar notificaciones de Agenda:",
        error instanceof Error ? error.name : "UnknownError",
      );
    }
  })();

  /* ======================================= */
  /* ESPERAR FINALIZACIÓN                    */
  /* ======================================= */

  try {
    await runningSync;
  } finally {
    /* ===================================== */
    /* LIBERAR CONTROL DE EJECUCIÓN          */
    /* ===================================== */

    runningSync = null;
  }
}
