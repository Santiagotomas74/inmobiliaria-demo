import type { CreatePropertyInput } from "@/validations/property";

import type { Coordinates } from "@/components/admin/map/LocationPickerMap";

import type { UploadedImage } from "@/services/uploadService";

export type PropertyFormData = {
  title: string;
  description: string;

  type: CreatePropertyInput["type"];
  operation: CreatePropertyInput["operation"];

  price: number;
  currency: NonNullable<CreatePropertyInput["currency"]>;
  expenses: number;
  priceOnRequest: boolean;

  address: string;
  city: string;
  province: string;
  neighborhood: string;
  postalCode: string;

  coordinates: Coordinates | null;
  publicCoordinates: Coordinates | null;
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

  condition: NonNullable<CreatePropertyInput["condition"]>;

  amenities: string[];
  services: string[];

  images: UploadedImage[];

  mainImage: string;

  videoUrl: string;

  videoPublicId: string;

  virtualTourUrl: string;

  status: NonNullable<CreatePropertyInput["status"]>;
  featured: boolean;
  active: boolean;
};

export type StepProps = {
  data: PropertyFormData;
  onChange: (data: Partial<PropertyFormData>) => void;
};

export const INITIAL_FORM_DATA: PropertyFormData = {
  title: "",
  description: "",

  type: "casa",
  operation: "venta",

  price: 0,
  currency: "USD",
  expenses: 0,
  priceOnRequest: false,

  address: "",
  city: "San Miguel",
  province: "Buenos Aires",
  neighborhood: "",
  postalCode: "",

  coordinates: null,
  publicCoordinates: null,
  showExactLocation: false,

  rooms: 0,
  bedrooms: 0,
  bathrooms: 0,
  garages: 0,

  surfaceTotal: 0,
  surfaceCovered: 0,
  surfaceUncovered: 0,

  age: 0,
  floors: 0,

  condition: "bueno",

  amenities: [],
  services: [],

  images: [],

  mainImage: "",

  videoUrl: "",

  videoPublicId: "",

  virtualTourUrl: "",

  status: "disponible",
  featured: false,
  active: true,
};
