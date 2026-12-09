import "server-only";

import type {
  AgendaEvent,
  AgendaEventDocument,
  AgendaEventStatus,
} from "@/types/agenda";

import type { ValuationData } from "@/types/valuation";

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

type StoredAgendaEvent = AgendaEventDocument & {
  _id: unknown;
};

type StoredValuation = ValuationData & {
  _id: unknown;
  createdAt: Date;
  updatedAt: Date;
};

/* ========================================= */
/* SERIALIZAR EVENTO                         */
/* ========================================= */

export function serializeAgendaEvent(event: StoredAgendaEvent): AgendaEvent {
  return {
    _id: String(event._id),

    title: event.title,

    description: event.description ?? "",

    type: event.type,

    status: event.status,

    priority: event.priority,

    source: event.source,

    startDate: new Date(event.startDate).toISOString(),

    endDate: event.endDate ? new Date(event.endDate).toISOString() : null,

    allDay: event.allDay ?? false,

    clientName: event.clientName ?? "",

    clientPhone: event.clientPhone ?? "",

    clientEmail: event.clientEmail ?? "",

    location: event.location ?? "",

    propertyId: event.propertyId ?? null,

    propertyTitle: event.propertyTitle ?? "",

    contactId: event.contactId ?? null,

    valuationId: event.valuationId ?? null,

    notes: event.notes ?? "",

    completedAt: event.completedAt
      ? new Date(event.completedAt).toISOString()
      : null,

    createdAt: new Date(event.createdAt).toISOString(),

    updatedAt: new Date(event.updatedAt).toISOString(),
  };
}

/* ========================================= */
/* SERIALIZAR VISITA DE TASACIÓN             */
/* ========================================= */

export function serializeValuationAgendaEvent(
  valuation: StoredValuation,
): AgendaEvent | null {
  if (!valuation.visitDate) {
    return null;
  }

  const visitDate = new Date(valuation.visitDate);

  if (Number.isNaN(visitDate.getTime())) {
    return null;
  }

  let status: AgendaEventStatus;

  switch (valuation.status) {
    case "visita_programada":
      status = "scheduled";
      break;

    case "en_evaluacion":
    case "completada":
      status = "completed";
      break;

    case "cancelada":
      status = "cancelled";
      break;

    default:
      return null;
  }

  const location = [
    valuation.address,
    valuation.neighborhood,
    valuation.city,
    valuation.province,
  ]
    .filter(Boolean)
    .join(", ");

  return {
    _id: `valuation-${String(valuation._id)}`,

    title: `Visita para tasación - ${valuation.name}`,

    description: valuation.description ?? "",

    type: "valuation_visit",

    status,

    priority: "normal",

    source: "valuation",

    startDate: visitDate.toISOString(),

    endDate: null,

    allDay: false,

    clientName: valuation.name,

    clientPhone: valuation.phone ?? "",

    clientEmail: valuation.email ?? "",

    location,

    propertyId: null,

    propertyTitle: "",

    contactId: null,

    valuationId: String(valuation._id),

    notes: valuation.internalNotes ?? "",

    completedAt:
      status === "completed" ? (valuation.completedAt ?? null) : null,

    createdAt: new Date(valuation.createdAt).toISOString(),

    updatedAt: new Date(valuation.updatedAt).toISOString(),
  };
}
