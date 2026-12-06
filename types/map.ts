import type {
  PropertyType,
  PropertyOperation,
  PropertyCurrency,
  PropertyStatus,
  GeoLocation,
} from "@/types/property";

export type MapProperty = {
  _id: string;

  title: string;

  type: PropertyType;

  operation: PropertyOperation;

  currency: PropertyCurrency;

  price: number;

  priceOnRequest: boolean;

  address: string;

  city: string;

  province: string;

  neighborhood: string;

  location: GeoLocation;

  rooms: number;

  bedrooms: number;

  bathrooms: number;

  surfaceTotal: number;

  mainImage: string;

  status: PropertyStatus;

  featured: boolean;

  active: boolean;
};

export type MapPropertyFilters = {
  search?: string;

  type?: PropertyType;

  operation?: PropertyOperation;

  status?: PropertyStatus;

  active?: boolean;
};

export type MapPropertiesResponse = {
  success: boolean;

  data: MapProperty[];

  total: number;

  message?: string;
};
