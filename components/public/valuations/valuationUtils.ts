import type { PublicValuationData } from "@/types/publicValuation";

import type { PropertyType, PropertyCondition } from "@/types/property";

import {
  House,
  Building2,
  Building,
  Map,
  Store,
  BriefcaseBusiness,
  Warehouse,
  Trees,
  Car,
  LayoutGrid,
  type LucideIcon,
} from "lucide-react";

/* ========================================= */
/* VALORES INICIALES                         */
/* ========================================= */

export const INITIAL_VALUATION_DATA: PublicValuationData = {
  propertyType: "casa",

  operation: "venta",

  address: "",

  city: "",

  province: "",

  neighborhood: "",

  surfaceTotal: 0,

  surfaceCovered: 0,

  rooms: 0,

  bedrooms: 0,

  bathrooms: 0,

  garages: 0,

  age: 0,

  condition: "bueno",

  name: "",

  email: "",

  phone: "",

  description: "",

  acceptedPrivacy: false,

  website: "",
};

/* ========================================= */
/* PASOS                                     */
/* ========================================= */

export const VALUATION_STEPS = [
  {
    id: 1,
    title: "Inmueble",
    description: "Información general",
  },
  {
    id: 2,
    title: "Características",
    description: "Detalles de la propiedad",
  },
  {
    id: 3,
    title: "Contacto",
    description: "Tus datos personales",
  },
] as const;

/* ========================================= */
/* TIPOS DE PROPIEDAD                        */
/* ========================================= */

export const PROPERTY_TYPE_OPTIONS: {
  value: PropertyType;
  label: string;
  icon: LucideIcon;
}[] = [
  {
    value: "casa",
    label: "Casa",
    icon: House,
  },
  {
    value: "departamento",
    label: "Departamento",
    icon: Building2,
  },
  {
    value: "ph",
    label: "PH",
    icon: Building,
  },
  {
    value: "terreno",
    label: "Terreno",
    icon: Map,
  },
  {
    value: "local",
    label: "Local comercial",
    icon: Store,
  },
  {
    value: "oficina",
    label: "Oficina",
    icon: BriefcaseBusiness,
  },
  {
    value: "galpon",
    label: "Galpón",
    icon: Warehouse,
  },
  {
    value: "quinta",
    label: "Quinta",
    icon: Trees,
  },
  {
    value: "duplex",
    label: "Dúplex",
    icon: House,
  },
  {
    value: "cochera",
    label: "Cochera",
    icon: Car,
  },
  {
    value: "otro",
    label: "Otro",
    icon: LayoutGrid,
  },
];

/* ========================================= */
/* ESTADO DEL INMUEBLE                       */
/* ========================================= */

export const PROPERTY_CONDITION_OPTIONS: {
  value: PropertyCondition;
  label: string;
}[] = [
  {
    value: "a_estrenar",
    label: "A estrenar",
  },
  {
    value: "excelente",
    label: "Excelente",
  },
  {
    value: "muy_bueno",
    label: "Muy bueno",
  },
  {
    value: "bueno",
    label: "Bueno",
  },
  {
    value: "regular",
    label: "Regular",
  },
  {
    value: "a_refaccionar",
    label: "A refaccionar",
  },
];

/* ========================================= */
/* ERRORES                                   */
/* ========================================= */

export type ValuationFormErrors = Partial<
  Record<keyof PublicValuationData, string>
>;

/* ========================================= */
/* PROPS COMPARTIDAS                         */
/* ========================================= */

export type ValuationStepProps = {
  data: PublicValuationData;

  errors: ValuationFormErrors;

  disabled?: boolean;

  onChange: <K extends keyof PublicValuationData>(
    field: K,
    value: PublicValuationData[K],
  ) => void;
};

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
  min-h-[130px] resize-y
`;

export const errorClass = `
  mt-1.5 text-xs font-medium text-red-600
`;
