import type {
  Property,
  PropertyFilters,
  Pagination,
  GeoLocation,
} from "@/types/property";

/* ========================================= */
/* PROPIEDAD PÚBLICA                         */
/* ========================================= */

export type PublicProperty = Pick<
  Property,
  | "_id"
  | "title"
  | "description"
  | "type"
  | "operation"
  | "price"
  | "currency"
  | "expenses"
  | "priceOnRequest"
  | "address"
  | "city"
  | "province"
  | "neighborhood"
  | "rooms"
  | "bedrooms"
  | "bathrooms"
  | "garages"
  | "surfaceTotal"
  | "surfaceCovered"
  | "surfaceUncovered"
  | "age"
  | "floors"
  | "condition"
  | "amenities"
  | "services"
  | "mainImage"
  | "videoUrl"
  | "virtualTourUrl"
  | "status"
  | "featured"
  | "createdAt"
> & {
  location: GeoLocation | null;

  images: {
    url: string;
  }[];
};

/* ========================================= */
/* FILTROS PÚBLICOS                          */
/* ========================================= */

export type PublicPropertyFilters = Omit<PropertyFilters, "active" | "status">;

/* ========================================= */
/* RESPUESTAS                                */
/* ========================================= */

export type PublicPropertiesResponse = {
  success: boolean;

  data: PublicProperty[];

  pagination: Pagination;

  message?: string;
};

export type PublicPropertyResponse = {
  success: boolean;

  data?: PublicProperty;

  message?: string;
};
