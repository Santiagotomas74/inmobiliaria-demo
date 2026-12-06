export const PROPERTY_TYPES = [
  "casa",
  "departamento",
  "ph",
  "terreno",
  "local",
  "oficina",
  "galpon",
  "quinta",
  "duplex",
  "cochera",
  "otro",
] as const;

export const PROPERTY_OPERATIONS = [
  "venta",
  "alquiler",
  "alquiler_temporario",
] as const;

export const PROPERTY_CURRENCIES = ["USD", "ARS"] as const;

export const PROPERTY_STATUSES = [
  "disponible",
  "reservada",
  "vendida",
  "alquilada",
] as const;

export const PROPERTY_CONDITIONS = [
  "a_estrenar",
  "excelente",
  "muy_bueno",
  "bueno",
  "regular",
  "a_refaccionar",
] as const;

export const PROPERTY_AMENITIES = [
  "Pileta",
  "Parrilla",
  "Jardín",
  "Patio",
  "Balcón",
  "Terraza",
  "Quincho",
  "Gimnasio",
  "SUM",
  "Seguridad",
  "Ascensor",
  "Aire acondicionado",
  "Calefacción",
  "Lavadero",
  "Vestidor",
  "Baulera",
  "Hidromasaje",
  "Portón automático",
  "Apto mascotas",
  "Apto profesional",
  "Accesibilidad",
] as const;

export const PROPERTY_SERVICES = [
  "Agua corriente",
  "Electricidad",
  "Gas natural",
  "Cloacas",
  "Internet",
  "Pavimento",
  "Alumbrado público",
  "Cable",
] as const;

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

export type PropertyType = (typeof PROPERTY_TYPES)[number];

export type PropertyOperation = (typeof PROPERTY_OPERATIONS)[number];

export type PropertyCurrency = (typeof PROPERTY_CURRENCIES)[number];

export type PropertyStatus = (typeof PROPERTY_STATUSES)[number];

export type PropertyCondition = (typeof PROPERTY_CONDITIONS)[number];

/* ========================================= */
/* UBICACIÓN GEOGRÁFICA                      */
/* ========================================= */

export interface GeoLocation {
  type: "Point";

  // MongoDB utiliza [longitud, latitud]
  coordinates: [number, number];
}

/* ========================================= */
/* IMÁGENES                                  */
/* ========================================= */

export interface PropertyImage {
  url: string;
  publicId: string;
}

/* ========================================= */
/* PROPIEDAD                                 */
/* ========================================= */

export interface PropertyData {
  title: string;
  description: string;

  type: PropertyType;
  operation: PropertyOperation;

  price: number;
  currency: PropertyCurrency;
  expenses: number;
  priceOnRequest: boolean;

  address: string;
  city: string;
  province: string;
  neighborhood: string;
  postalCode: string;

  location: GeoLocation;
  publicLocation?: GeoLocation | null;
  showExactLocation: boolean;

  rooms: number;
  bedrooms: number;
  bathrooms: number;
  garages: number;

  surfaceTotal: number;
  surfaceCovered: number;
  surfaceUncovered: number;

  age: number;
  floors: number;

  condition: PropertyCondition;

  amenities: string[];
  services: string[];

  images: PropertyImage[];
  mainImage: string;
  videoUrl: string;
  videoPublicId: string;
  virtualTourUrl: string;

  status: PropertyStatus;

  featured: boolean;
  active: boolean;

  views: number;
}

export interface Property extends PropertyData {
  _id: string;
  createdAt: string;
  updatedAt: string;
}
/* ========================================= */
/* DOCUMENTO DE MONGODB                      */
/* ========================================= */

export interface PropertyDocument extends PropertyData {
  createdAt: Date;

  updatedAt: Date;
}
/* ========================================= */
/* FILTROS                                   */
/* ========================================= */

export interface PropertyFilters {
  search?: string;

  type?: PropertyType;
  operation?: PropertyOperation;
  currency?: PropertyCurrency;
  status?: PropertyStatus;

  city?: string;
  province?: string;
  neighborhood?: string;

  minPrice?: number;
  maxPrice?: number;

  rooms?: number;
  bedrooms?: number;
  bathrooms?: number;
  garages?: number;

  minSurface?: number;
  maxSurface?: number;

  featured?: boolean;
  active?: boolean;

  page?: number;
  limit?: number;

  sort?:
    | "newest"
    | "oldest"
    | "price_asc"
    | "price_desc"
    | "surface_desc"
    | "most_viewed";

  north?: number;
  south?: number;
  east?: number;
  west?: number;
}

/* ========================================= */
/* PAGINACIÓN                                */
/* ========================================= */

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

/* ========================================= */
/* RESPUESTAS API                            */
/* ========================================= */

export interface PropertiesResponse {
  success: boolean;
  data: Property[];
  pagination: Pagination;
}

export interface PropertyResponse {
  success: boolean;
  message?: string;
  data?: Property;
}
