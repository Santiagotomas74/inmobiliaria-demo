import type { Pagination } from "./property";

/* ========================================= */
/* CONSTANTES                                */
/* ========================================= */

export const CONTACT_STATUSES = [
  "pendiente",
  "contactada",
  "en_seguimiento",
  "finalizada",
  "descartada",
] as const;

export const CONTACT_TYPES = ["general", "propiedad", "visita"] as const;

export const CONTACT_SOURCES = [
  "web",
  "whatsapp",
  "telefono",
  "email",
  "presencial",
  "otro",
] as const;

export const CONTACT_PRIORITIES = ["baja", "normal", "alta"] as const;

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

export type ContactStatus = (typeof CONTACT_STATUSES)[number];

export type ContactType = (typeof CONTACT_TYPES)[number];

export type ContactSource = (typeof CONTACT_SOURCES)[number];

export type ContactPriority = (typeof CONTACT_PRIORITIES)[number];

/* ========================================= */
/* DATOS DE CONSULTA                         */
/* ========================================= */

export type ContactData = {
  name: string;

  email: string;

  phone: string;

  type: ContactType;

  source: ContactSource;

  propertyId: string | null;

  propertyTitle: string;

  message: string;

  status: ContactStatus;

  priority: ContactPriority;

  internalNotes: string;

  isRead: boolean;

  contactedAt: string | null;

  followUpAt: string | null;
};

export type Contact = ContactData & {
  _id: string;

  createdAt: string;

  updatedAt: string;
};

/* ========================================= */
/* FILTROS                                   */
/* ========================================= */

export type ContactFilters = {
  search?: string;

  status?: ContactStatus;

  type?: ContactType;

  source?: ContactSource;

  priority?: ContactPriority;

  isRead?: boolean;

  page?: number;

  limit?: number;
};

/* ========================================= */
/* ESTADÍSTICAS                              */
/* ========================================= */

export type ContactStats = {
  total: number;

  pending: number;

  contacted: number;

  following: number;

  completed: number;

  discarded: number;

  unread: number;
};

/* ========================================= */
/* RESPUESTAS                                */
/* ========================================= */

export type ContactsResponse = {
  success: boolean;

  data: Contact[];

  pagination: Pagination;

  stats: ContactStats;

  message?: string;
};

export type ContactResponse = {
  success: boolean;

  data?: Contact;

  message?: string;
};
