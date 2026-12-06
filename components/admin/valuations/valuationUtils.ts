import type {
  ValuationStatus,
  ValuationOperation,
  ValuationData,
} from "@/types/valuation";

import type {
  PropertyType,
  PropertyCondition,
  PropertyCurrency,
} from "@/types/property";

/* ========================================= */
/* REUTILIZAR FUNCIONES DE CONSULTAS         */
/* ========================================= */

export {
  inputClass,
  labelClass,
  textareaClass,
  formatContactDate,
  toLocalDateTime,
  getWhatsAppUrl,
  CONTACT_SOURCE_LABELS,
} from "../contacts/contactUtils";

/* ========================================= */
/* ESTADOS                                   */
/* ========================================= */

export const VALUATION_STATUS_LABELS: Record<ValuationStatus, string> = {
  pendiente: "Pendiente",
  contactada: "Contactada",
  visita_programada: "Visita programada",
  en_evaluacion: "En evaluación",
  completada: "Completada",
  cancelada: "Cancelada",
};

export const VALUATION_STATUS_STYLES: Record<ValuationStatus, string> = {
  pendiente: "bg-amber-50 text-amber-700",
  contactada: "bg-blue-50 text-blue-700",
  visita_programada: "bg-purple-50 text-purple-700",
  en_evaluacion: "bg-cyan-50 text-cyan-700",
  completada: "bg-emerald-50 text-emerald-700",
  cancelada: "bg-slate-100 text-slate-600",
};

/* ========================================= */
/* OPERACIONES                               */
/* ========================================= */

export const VALUATION_OPERATION_LABELS: Record<ValuationOperation, string> = {
  venta: "Venta",
  alquiler: "Alquiler",
};

/* ========================================= */
/* TIPOS DE PROPIEDADES                       */
/* ========================================= */

export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  casa: "Casa",
  departamento: "Departamento",
  ph: "PH",
  terreno: "Terreno",
  local: "Local comercial",
  oficina: "Oficina",
  galpon: "Galpón",
  quinta: "Quinta",
  duplex: "Dúplex",
  cochera: "Cochera",
  otro: "Otro",
};

/* ========================================= */
/* ESTADO DEL INMUEBLE                        */
/* ========================================= */

export const PROPERTY_CONDITION_LABELS: Record<PropertyCondition, string> = {
  a_estrenar: "A estrenar",
  excelente: "Excelente",
  muy_bueno: "Muy bueno",
  bueno: "Bueno",
  regular: "Regular",
  a_refaccionar: "A refaccionar",
};

/* ========================================= */
/* DATOS INICIALES                           */
/* ========================================= */

export const INITIAL_VALUATION_DATA: ValuationData = {
  name: "",
  email: "",
  phone: "",

  source: "whatsapp",

  propertyType: "casa",

  operation: "venta",

  address: "",

  city: "San Miguel",

  province: "Buenos Aires",

  neighborhood: "",

  surfaceTotal: 0,

  surfaceCovered: 0,

  rooms: 0,

  bedrooms: 0,

  bathrooms: 0,

  garages: 0,

  condition: "bueno",

  age: 0,

  description: "",

  status: "pendiente",

  internalNotes: "",

  isRead: true,

  visitDate: null,

  estimatedValue: null,

  estimatedCurrency: "USD",

  valuationNotes: "",

  completedAt: null,
};

/* ========================================= */
/* FORMATEAR VALOR ESTIMADO                  */
/* ========================================= */

export function formatEstimatedValue(
  value: number | null,
  currency: PropertyCurrency,
) {
  if (value === null || value <= 0) {
    return "Sin tasar";
  }

  const formatted = new Intl.NumberFormat("es-AR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value);

  return `${currency} ${formatted}`;
}
