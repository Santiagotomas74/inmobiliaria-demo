import type {
  ContactStatus,
  ContactType,
  ContactSource,
  ContactPriority,
} from "@/types/contact";

/* ========================================= */
/* ESTADOS                                   */
/* ========================================= */

export const CONTACT_STATUS_LABELS: Record<ContactStatus, string> = {
  pendiente: "Pendiente",
  contactada: "Contactada",
  en_seguimiento: "En seguimiento",
  finalizada: "Finalizada",
  descartada: "Descartada",
};

export const CONTACT_STATUS_STYLES: Record<ContactStatus, string> = {
  pendiente: "bg-amber-50 text-amber-700",
  contactada: "bg-blue-50 text-blue-700",
  en_seguimiento: "bg-purple-50 text-purple-700",
  finalizada: "bg-emerald-50 text-emerald-700",
  descartada: "bg-slate-100 text-slate-600",
};

/* ========================================= */
/* TIPOS DE CONSULTA                         */
/* ========================================= */

export const CONTACT_TYPE_LABELS: Record<ContactType, string> = {
  general: "Consulta general",
  propiedad: "Consulta por propiedad",
  visita: "Solicitud de visita",
};

/* ========================================= */
/* ORIGEN                                    */
/* ========================================= */

export const CONTACT_SOURCE_LABELS: Record<ContactSource, string> = {
  web: "Página web",
  whatsapp: "WhatsApp",
  telefono: "Teléfono",
  email: "Correo electrónico",
  presencial: "Presencial",
  otro: "Otro",
};

/* ========================================= */
/* PRIORIDADES                               */
/* ========================================= */

export const CONTACT_PRIORITY_LABELS: Record<ContactPriority, string> = {
  baja: "Baja",
  normal: "Normal",
  alta: "Alta",
};

export const CONTACT_PRIORITY_STYLES: Record<ContactPriority, string> = {
  baja: "bg-slate-100 text-slate-600",
  normal: "bg-blue-50 text-blue-700",
  alta: "bg-red-50 text-red-700",
};

/* ========================================= */
/* FORMATEAR FECHA                           */
/* ========================================= */

export function formatContactDate(value: string | null) {
  if (!value) return "Sin fecha";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Sin fecha";
  }

  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Argentina/Buenos_Aires",
  }).format(date);
}

/* ========================================= */
/* FECHA PARA INPUT DATETIME-LOCAL           */
/* ========================================= */

export function toLocalDateTime(value: string | null) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const offset = date.getTimezoneOffset() * 60000;

  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

/* ========================================= */
/* WHATSAPP                                  */
/* ========================================= */

export function getWhatsAppUrl(phone: string, message = ""): string | null {
  const normalized = phone.trim();

  // Se requiere número internacional completo.
  if (!normalized.startsWith("+")) {
    return null;
  }

  const digits = normalized.replace(/\D/g, "");

  if (digits.length < 8 || digits.length > 15) {
    return null;
  }

  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/* ========================================= */
/* ESTILOS                                   */
/* ========================================= */

export const inputClass =
  "h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:opacity-50";

export const labelClass = "mb-1.5 block text-xs font-semibold text-slate-700";

export const textareaClass =
  "min-h-[110px] w-full resize-y rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
