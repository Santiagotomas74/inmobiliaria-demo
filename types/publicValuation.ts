import type { PropertyType, PropertyCondition } from "@/types/property";

/* ========================================= */
/* OPERACIONES                               */
/* ========================================= */

export const PUBLIC_VALUATION_OPERATIONS = ["venta", "alquiler"] as const;

export type PublicValuationOperation =
  (typeof PUBLIC_VALUATION_OPERATIONS)[number];

/* ========================================= */
/* DATOS DEL FORMULARIO                      */
/* ========================================= */

export interface PublicValuationData {
  // Información del inmueble
  propertyType: PropertyType;
  operation: PublicValuationOperation;
  address: string;
  city: string;
  province: string;
  neighborhood: string;

  // Características
  surfaceTotal: number;
  surfaceCovered: number;
  rooms: number;
  bedrooms: number;
  bathrooms: number;
  garages: number;
  age: number;
  condition: PropertyCondition;

  // Datos de contacto
  name: string;
  email: string;
  phone: string;
  description: string;

  // Consentimiento
  acceptedPrivacy: boolean;

  // Protección antispam
  website: string;
}

/* ========================================= */
/* RESPUESTA DE LA API                       */
/* ========================================= */

export interface PublicValuationResponse {
  success: boolean;
  message: string;
  errors?: Record<string, string[]>;
}
