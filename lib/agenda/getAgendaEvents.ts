import "server-only";

import { connectDB } from "@/lib/mongodb";

import AgendaEventModel from "@/models/AgendaEvent";

import Valuation from "@/models/Valuation";

import type { AgendaEvent, AgendaFilters, AgendaStats } from "@/types/agenda";

import {
  serializeAgendaEvent,
  serializeValuationAgendaEvent,
} from "./serializeAgendaEvent";

import { getAgendaDateRange } from "./agendaDates";

/* ========================================= */
/* NORMALIZAR BÚSQUEDA                       */
/* ========================================= */

function normalizeSearch(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/* ========================================= */
/* ESTADÍSTICAS                              */
/* ========================================= */

export function getAgendaStats(events: AgendaEvent[]): AgendaStats {
  const stats: AgendaStats = {
    total: events.length,
    scheduled: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0,
    pending: 0,
  };

  for (const event of events) {
    switch (event.status) {
      case "scheduled":
        stats.scheduled++;
        break;

      case "confirmed":
        stats.confirmed++;
        break;

      case "completed":
        stats.completed++;
        break;

      case "cancelled":
        stats.cancelled++;
        break;
    }
  }

  stats.pending = stats.scheduled + stats.confirmed;

  return stats;
}

/* ========================================= */
/* OBTENER EVENTOS                           */
/* ========================================= */

export async function getAgendaEvents(filters: AgendaFilters): Promise<{
  events: AgendaEvent[];
  stats: AgendaStats;
}> {
  await connectDB();

  /* ======================================= */
  /* RANGO DE FECHAS                         */
  /* ======================================= */

  const { start, end } = getAgendaDateRange(filters.from, filters.to);

  /* ======================================= */
  /* VALIDAR RANGO                           */
  /* ======================================= */

  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime()) ||
    start >= end
  ) {
    throw new Error("El rango de fechas no es válido");
  }

  /* ======================================= */
  /* FILTROS MONGODB                         */
  /* ======================================= */

  const agendaQuery = {
    startDate: {
      $lt: end,
    },

    $or: [
      {
        startDate: {
          $gte: start,
        },
      },
      {
        endDate: {
          $gt: start,
        },
      },
    ],

    ...(filters.type
      ? {
          type: filters.type,
        }
      : {}),

    ...(filters.status
      ? {
          status: filters.status,
        }
      : {}),

    ...(filters.source === "manual" || filters.source === "contact"
      ? {
          source: filters.source,
        }
      : {}),
  };

  /* ======================================= */
  /* DETERMINAR ORÍGENES                     */
  /* ======================================= */

  const includeAgenda = filters.source !== "valuation";

  const includeValuations =
    (!filters.source || filters.source === "valuation") &&
    (!filters.type || filters.type === "valuation_visit");

  /* ======================================= */
  /* CONSULTAR COLECCIONES                   */
  /* ======================================= */

  const [agendaDocuments, valuationDocuments] = await Promise.all([
    includeAgenda
      ? AgendaEventModel.find(agendaQuery)
          .sort({
            startDate: 1,
          })
          .lean()
          .exec()
      : Promise.resolve([]),

    includeValuations
      ? Valuation.find({
          status: {
            $in: [
              "visita_programada",
              "en_evaluacion",
              "completada",
              "cancelada",
            ] as const,
          },

          visitDate: {
            $exists: true,
            $nin: [null, ""],
          },
        })
          .lean()
          .exec()
      : Promise.resolve([]),
  ]);

  /* ======================================= */
  /* SERIALIZAR EVENTOS MANUALES             */
  /* ======================================= */

  const agendaEvents: AgendaEvent[] = agendaDocuments.map((document) =>
    serializeAgendaEvent(document),
  );

  /* ======================================= */
  /* SERIALIZAR TASACIONES                   */
  /* ======================================= */

  const valuationEvents: AgendaEvent[] = [];

  for (const valuation of valuationDocuments) {
    const event = serializeValuationAgendaEvent(valuation);

    if (!event) {
      continue;
    }

    const eventDate = new Date(event.startDate);

    if (Number.isNaN(eventDate.getTime())) {
      continue;
    }

    if (eventDate >= start && eventDate < end) {
      valuationEvents.push(event);
    }
  }

  /* ======================================= */
  /* UNIFICAR EVENTOS                        */
  /* ======================================= */

  let events: AgendaEvent[] = [...agendaEvents, ...valuationEvents];

  /* ======================================= */
  /* FILTRAR POR TIPO                        */
  /* ======================================= */

  if (filters.type) {
    events = events.filter((event) => event.type === filters.type);
  }

  /* ======================================= */
  /* FILTRAR POR ESTADO                      */
  /* ======================================= */

  if (filters.status) {
    events = events.filter((event) => event.status === filters.status);
  }

  /* ======================================= */
  /* FILTRAR POR ORIGEN                      */
  /* ======================================= */

  if (filters.source) {
    events = events.filter((event) => event.source === filters.source);
  }

  /* ======================================= */
  /* BUSCADOR                                */
  /* ======================================= */

  if (filters.search?.trim()) {
    const search = normalizeSearch(filters.search);

    events = events.filter((event) => {
      const content = normalizeSearch(
        [
          event.title,
          event.description,
          event.clientName,
          event.clientPhone,
          event.clientEmail,
          event.location,
          event.propertyTitle,
          event.notes,
        ]
          .filter(Boolean)
          .join(" "),
      );

      return content.includes(search);
    });
  }

  /* ======================================= */
  /* ORDENAR CRONOLÓGICAMENTE                */
  /* ======================================= */

  events.sort((first, second) => {
    const difference =
      new Date(first.startDate).getTime() -
      new Date(second.startDate).getTime();

    return difference || first._id.localeCompare(second._id);
  });

  /* ======================================= */
  /* RESPUESTA                               */
  /* ======================================= */

  return {
    events,

    stats: getAgendaStats(events),
  };
}
