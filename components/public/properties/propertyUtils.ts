import type {
  PropertyType,
  PropertyOperation,
  PropertyCurrency,
} from "@/types/property";

import type { PublicProperty } from "@/types/publicProperty";

/* ========================================= */
/* TIPOS DE PROPIEDADES                      */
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
  otro: "Otra propiedad",
};

/* ========================================= */
/* OPERACIONES                               */
/* ========================================= */

export const PROPERTY_OPERATION_LABELS: Record<PropertyOperation, string> = {
  venta: "Venta",
  alquiler: "Alquiler",
  alquiler_temporario: "Alquiler temporario",
};

export const PROPERTY_OPERATION_STYLES: Record<PropertyOperation, string> = {
  venta: "bg-brand-primary text-white",

  alquiler: "bg-emerald-600 text-white",

  alquiler_temporario: "bg-amber-500 text-white",
};

/* ========================================= */
/* FORMATEAR PRECIO                          */
/* ========================================= */

export function formatPropertyPrice(
  price: number,
  currency: PropertyCurrency,
  priceOnRequest = false,
): string {
  if (priceOnRequest || price <= 0) {
    return "Consultar precio";
  }

  const formatted = new Intl.NumberFormat("es-AR", {
    maximumFractionDigits: 2,
  }).format(price);

  return currency === "USD" ? `USD ${formatted}` : `$ ${formatted}`;
}

/* ========================================= */
/* FORMATEAR SUPERFICIE                      */
/* ========================================= */

export function formatSurface(surface: number): string {
  return `${new Intl.NumberFormat("es-AR", {
    maximumFractionDigits: 2,
  }).format(surface)} m²`;
}

/* ========================================= */
/* UBICACIÓN                                 */
/* ========================================= */

export function getPropertyLocation(property: PublicProperty): string {
  return [property.neighborhood, property.city, property.province]
    .filter(Boolean)
    .filter((value, index, array) => array.indexOf(value) === index)
    .join(", ");
}

/* ========================================= */
/* IMAGEN PRINCIPAL                          */
/* ========================================= */

export function getPropertyImage(property: PublicProperty): string {
  return property.mainImage || property.images?.[0]?.url || "";
}

/* ========================================= */
/* URL DE LA PROPIEDAD                       */
/* ========================================= */

export function getPropertyUrl(propertyId: string): string {
  return `/propiedades/${encodeURIComponent(propertyId)}`;
}
