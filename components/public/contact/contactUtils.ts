import type {
  PublicContactData,
  PublicContactType,
} from "@/types/publicContact";

/* ========================================= */
/* VALORES INICIALES                         */
/* ========================================= */

export const INITIAL_CONTACT_DATA: PublicContactData = {
  name: "",

  email: "",

  phone: "",

  type: "general",

  propertyId: null,

  message: "",

  acceptedPrivacy: false,

  website: "",
};

/* ========================================= */
/* TIPOS DE CONSULTAS                        */
/* ========================================= */

export const CONTACT_TYPE_OPTIONS: {
  value: PublicContactType;
  label: string;
  description: string;
}[] = [
  {
    value: "general",
    label: "Consulta general",
    description: "Información sobre nuestros servicios.",
  },
  {
    value: "propiedad",
    label: "Consultar por una propiedad",
    description: "Solicitar información sobre un inmueble.",
  },
  {
    value: "visita",
    label: "Coordinar una visita",
    description: "Solicitar una visita a una propiedad.",
  },
];

/* ========================================= */
/* ESTILOS                                   */
/* ========================================= */

export const inputClass = `
  w-full rounded-xl border border-slate-200
  bg-white px-4 py-3 text-sm text-slate-800
  outline-none transition-all
  placeholder:text-slate-400
  focus:border-brand-primary
  focus:ring-4 focus:ring-brand-primary/5
  disabled:cursor-not-allowed
  disabled:bg-slate-50
`;

export const labelClass = `
  mb-2 block text-sm font-semibold
  text-slate-700
`;

export const textareaClass = `
  ${inputClass}
  min-h-[150px] resize-y
`;

export const errorClass = `
  mt-1.5 text-xs font-medium text-red-600
`;
