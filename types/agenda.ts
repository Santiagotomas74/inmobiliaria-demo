/* ========================================= */
/* TIPOS DE EVENTOS                          */
/* ========================================= */

export const AGENDA_EVENT_TYPES = [
  "property_visit",
  "office_meeting",
  "valuation_visit",
  "document_signing",
  "reminder",
  "other",
] as const;

export type AgendaEventType = (typeof AGENDA_EVENT_TYPES)[number];

/* ========================================= */
/* ESTADOS                                   */
/* ========================================= */

export const AGENDA_EVENT_STATUSES = [
  "scheduled",
  "confirmed",
  "completed",
  "cancelled",
] as const;

export type AgendaEventStatus = (typeof AGENDA_EVENT_STATUSES)[number];

/* ========================================= */
/* ORIGEN                                    */
/* ========================================= */

export const AGENDA_EVENT_SOURCES = ["manual", "contact", "valuation"] as const;

export type AgendaEventSource = (typeof AGENDA_EVENT_SOURCES)[number];

/* ========================================= */
/* PRIORIDADES                               */
/* ========================================= */

export const AGENDA_PRIORITIES = ["low", "normal", "high"] as const;

export type AgendaPriority = (typeof AGENDA_PRIORITIES)[number];

/* ========================================= */
/* DATOS DEL EVENTO                          */
/* ========================================= */

export interface AgendaEventData {
  title: string;

  description: string;

  type: AgendaEventType;

  status: AgendaEventStatus;

  priority: AgendaPriority;

  source: AgendaEventSource;

  startDate: string;

  endDate: string | null;

  allDay: boolean;

  clientName: string;

  clientPhone: string;

  clientEmail: string;

  location: string;

  propertyId: string | null;

  propertyTitle: string;

  contactId: string | null;

  valuationId: string | null;

  notes: string;

  completedAt: string | null;
}

/* ========================================= */
/* DOCUMENTO MONGODB                         */
/* ========================================= */

export interface AgendaEventDocument extends Omit<
  AgendaEventData,
  "startDate" | "endDate" | "completedAt"
> {
  startDate: Date;

  endDate: Date | null;

  completedAt: Date | null;

  createdAt: Date;

  updatedAt: Date;
}

/* ========================================= */
/* EVENTO SERIALIZADO                        */
/* ========================================= */

export interface AgendaEvent extends AgendaEventData {
  _id: string;

  createdAt: string;

  updatedAt: string;
}

/* ========================================= */
/* FILTROS                                   */
/* ========================================= */

export interface AgendaFilters {
  from: string;

  to: string;

  type?: AgendaEventType;

  status?: AgendaEventStatus;

  source?: AgendaEventSource;

  search?: string;
}

/* ========================================= */
/* ESTADÍSTICAS                              */
/* ========================================= */

export interface AgendaStats {
  total: number;

  scheduled: number;

  confirmed: number;

  completed: number;

  cancelled: number;

  pending: number;
}

/* ========================================= */
/* RESPUESTAS                                */
/* ========================================= */

export interface AgendaEventsResponse {
  success: boolean;

  data: AgendaEvent[];

  stats: AgendaStats;

  message?: string;
}

export interface AgendaEventResponse {
  success: boolean;

  data?: AgendaEvent;

  message?: string;
}
