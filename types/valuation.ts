import type {
  Pagination,
  PropertyType,
  PropertyCurrency,
  PropertyCondition,
} from "./property";

import type { ContactSource } from "./contact";

/* ========================================= */
/* CONSTANTES                                */
/* ========================================= */

export const VALUATION_STATUSES = [
  "pendiente",
  "contactada",
  "visita_programada",
  "en_evaluacion",
  "completada",
  "cancelada",
] as const;

export const VALUATION_OPERATIONS = ["venta", "alquiler"] as const;

export type ValuationStatus = (typeof VALUATION_STATUSES)[number];

export type ValuationOperation = (typeof VALUATION_OPERATIONS)[number];

/* ========================================= */
/* DATOS DE TASACIÓN                         */
/* ========================================= */

export type ValuationData = {
  name: string;

  email: string;

  phone: string;

  source: ContactSource;

  propertyType: PropertyType;

  operation: ValuationOperation;

  address: string;

  city: string;

  province: string;

  neighborhood: string;

  surfaceTotal: number;

  surfaceCovered: number;

  rooms: number;

  bedrooms: number;

  bathrooms: number;

  garages: number;

  condition: PropertyCondition;

  age: number;

  description: string;

  status: ValuationStatus;

  internalNotes: string;

  isRead: boolean;

  visitDate: string | null;

  estimatedValue: number | null;

  estimatedCurrency: PropertyCurrency;

  valuationNotes: string;

  completedAt: string | null;
};

export type Valuation = ValuationData & {
  _id: string;

  createdAt: string;

  updatedAt: string;
};

/* ========================================= */
/* FILTROS                                   */
/* ========================================= */

export type ValuationFilters = {
  search?: string;

  status?: ValuationStatus;

  propertyType?: PropertyType;

  operation?: ValuationOperation;

  isRead?: boolean;

  page?: number;

  limit?: number;
};

/* ========================================= */
/* ESTADÍSTICAS                              */
/* ========================================= */

export type ValuationStats = {
  total: number;

  pending: number;

  contacted: number;

  scheduled: number;

  evaluating: number;

  completed: number;

  cancelled: number;

  unread: number;
};

/* ========================================= */
/* RESPUESTAS                                */
/* ========================================= */

export type ValuationsResponse = {
  success: boolean;

  data: Valuation[];

  pagination: Pagination;

  stats: ValuationStats;

  message?: string;
};

export type ValuationResponse = {
  success: boolean;

  data?: Valuation;

  message?: string;
};
