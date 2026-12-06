import type {
  GeoLocation,
  PropertyType,
  PropertyOperation,
  PropertyCurrency,
  PropertyStatus,
} from "@/types/property";

export type PublicMapProperty = {
  _id: string;

  title: string;

  type: PropertyType;

  operation: PropertyOperation;

  price: number;

  currency: PropertyCurrency;

  priceOnRequest: boolean;

  address: string;

  city: string;

  province: string;

  neighborhood: string;

  location: GeoLocation;

  rooms: number;

  bedrooms: number;

  bathrooms: number;

  garages: number;

  surfaceTotal: number;

  mainImage: string;

  status: PropertyStatus;

  featured: boolean;
};

export type PublicMapFilters = {
  search?: string;

  type?: PropertyType;

  operation?: PropertyOperation;

  currency?: PropertyCurrency;

  minPrice?: number;

  maxPrice?: number;

  bedrooms?: number;

  bathrooms?: number;

  minSurface?: number;
};

export type PublicMapResponse = {
  success: boolean;

  data: PublicMapProperty[];

  total: number;

  truncated: boolean;

  message?: string;
};
