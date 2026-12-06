import { z } from "zod";

import {
  PROPERTY_TYPES,
  PROPERTY_OPERATIONS,
  PROPERTY_CURRENCIES,
  PROPERTY_STATUSES,
  PROPERTY_CONDITIONS,
} from "@/types/property";

/* ========================================= */
/* VALIDACIONES REUTILIZABLES                */
/* ========================================= */

const nonNegativeNumber = z
  .number()
  .finite()
  .min(0, "El valor no puede ser negativo");

const nonNegativeInteger = z
  .number()
  .int()
  .min(0, "El valor no puede ser negativo");

const optionalUrl = z.union([
  z
    .url()
    .refine(
      (value) => /^https?:\/\//i.test(value),
      "La URL debe utilizar HTTP o HTTPS",
    ),
  z.literal(""),
]);

/* ========================================= */
/* VALIDACIÓN GEOJSON                        */
/* ========================================= */

export const geoLocationSchema = z.object({
  type: z.literal("Point"),

  coordinates: z.tuple([
    z.number().finite().min(-180).max(180),

    z.number().finite().min(-90).max(90),
  ]),
});

/* ========================================= */
/* VALIDACIÓN DE IMÁGENES                    */
/* ========================================= */

export const propertyImageSchema = z.object({
  url: z
    .url()
    .refine(
      (value) => /^https?:\/\//i.test(value),
      "La URL debe utilizar HTTP o HTTPS",
    ),

  publicId: z.string().trim().max(500).default(""),
});

/* ========================================= */
/* ESQUEMA BASE                              */
/* ========================================= */

const propertyBaseSchema = z.object({
  /* INFORMACIÓN GENERAL */

  title: z
    .string()
    .trim()
    .min(3, "El título debe tener al menos 3 caracteres")
    .max(150),

  description: z
    .string()
    .trim()
    .min(10, "La descripción debe tener al menos 10 caracteres")
    .max(15000),

  type: z.enum(PROPERTY_TYPES),

  operation: z.enum(PROPERTY_OPERATIONS),

  /* INFORMACIÓN ECONÓMICA */

  price: nonNegativeNumber.default(0),

  currency: z.enum(PROPERTY_CURRENCIES).default("USD"),

  expenses: nonNegativeNumber.default(0),

  priceOnRequest: z.boolean().default(false),

  /* UBICACIÓN */

  address: z.string().trim().min(3, "La dirección es obligatoria").max(250),

  city: z.string().trim().min(2, "La localidad es obligatoria").max(100),

  province: z.string().trim().min(2).max(100).default("Buenos Aires"),

  neighborhood: z.string().trim().max(100).default(""),

  postalCode: z.string().trim().max(20).default(""),

  location: geoLocationSchema,

  publicLocation: geoLocationSchema.nullable().optional(),

  showExactLocation: z.boolean().default(false),

  /* CARACTERÍSTICAS */

  rooms: nonNegativeInteger.default(0),

  bedrooms: nonNegativeInteger.default(0),

  bathrooms: nonNegativeInteger.default(0),

  garages: nonNegativeInteger.default(0),

  surfaceTotal: nonNegativeNumber.default(0),

  surfaceCovered: nonNegativeNumber.default(0),

  surfaceUncovered: nonNegativeNumber.default(0),

  age: nonNegativeInteger.default(0),

  floors: nonNegativeInteger.default(0),

  condition: z.enum(PROPERTY_CONDITIONS).default("bueno"),

  /* COMODIDADES Y SERVICIOS */

  amenities: z.array(z.string().trim().min(1).max(100)).max(100).default([]),

  services: z.array(z.string().trim().min(1).max(100)).max(100).default([]),

  /* MULTIMEDIA */

  images: z
    .array(propertyImageSchema)
    .max(40, "Se permiten hasta 40 imágenes por propiedad")
    .default([]),

  mainImage: optionalUrl.default(""),

  videoUrl: optionalUrl.default(""),

  videoPublicId: z.string().trim().max(500).default(""),

  virtualTourUrl: optionalUrl.default(""),

  /* ESTADO */

  status: z.enum(PROPERTY_STATUSES).default("disponible"),

  featured: z.boolean().default(false),

  active: z.boolean().default(true),
});

/* ========================================= */
/* VALIDACIÓN DE CREACIÓN                    */
/* ========================================= */

export const createPropertySchema = propertyBaseSchema.superRefine(
  (data, ctx) => {
    if (!data.priceOnRequest && data.price <= 0) {
      ctx.addIssue({
        code: "custom",
        path: ["price"],
        message: "El precio debe ser mayor a cero",
      });
    }

    if (data.surfaceTotal > 0 && data.surfaceCovered > data.surfaceTotal) {
      ctx.addIssue({
        code: "custom",
        path: ["surfaceCovered"],
        message: "La superficie cubierta no puede superar la superficie total",
      });
    }

    if (data.surfaceTotal > 0 && data.surfaceUncovered > data.surfaceTotal) {
      ctx.addIssue({
        code: "custom",
        path: ["surfaceUncovered"],
        message:
          "La superficie descubierta no puede superar la superficie total",
      });
    }

    if (
      data.mainImage &&
      !data.images.some((image) => image.url === data.mainImage)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["mainImage"],
        message: "La portada debe pertenecer a las imágenes cargadas",
      });
    }
  },
);

/* ========================================= */
/* VALIDACIÓN DE ACTUALIZACIÓN               */
/* ========================================= */

export const updatePropertySchema = z
  .object({
    title: propertyBaseSchema.shape.title.optional(),
    description: propertyBaseSchema.shape.description.optional(),

    type: z.enum(PROPERTY_TYPES).optional(),
    operation: z.enum(PROPERTY_OPERATIONS).optional(),

    price: nonNegativeNumber.optional(),
    currency: z.enum(PROPERTY_CURRENCIES).optional(),
    expenses: nonNegativeNumber.optional(),
    priceOnRequest: z.boolean().optional(),

    address: propertyBaseSchema.shape.address.optional(),
    city: propertyBaseSchema.shape.city.optional(),
    province: z.string().trim().min(2).max(100).optional(),
    neighborhood: z.string().trim().max(100).optional(),
    postalCode: z.string().trim().max(20).optional(),

    location: geoLocationSchema.optional(),
    publicLocation: geoLocationSchema.nullable().optional(),
    showExactLocation: z.boolean().optional(),

    rooms: nonNegativeInteger.optional(),
    bedrooms: nonNegativeInteger.optional(),
    bathrooms: nonNegativeInteger.optional(),
    garages: nonNegativeInteger.optional(),

    surfaceTotal: nonNegativeNumber.optional(),
    surfaceCovered: nonNegativeNumber.optional(),
    surfaceUncovered: nonNegativeNumber.optional(),

    age: nonNegativeInteger.optional(),
    floors: nonNegativeInteger.optional(),

    condition: z.enum(PROPERTY_CONDITIONS).optional(),

    amenities: z.array(z.string().trim().min(1).max(100)).max(100).optional(),

    services: z.array(z.string().trim().min(1).max(100)).max(100).optional(),

    images: z.array(propertyImageSchema).max(40).optional(),

    mainImage: optionalUrl.optional(),
    videoUrl: optionalUrl.optional(),

    videoPublicId: z.string().trim().max(500).optional(),

    virtualTourUrl: optionalUrl.optional(),
    status: z.enum(PROPERTY_STATUSES).optional(),

    featured: z.boolean().optional(),
    active: z.boolean().optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    "No se enviaron campos para actualizar",
  );

/* ========================================= */
/* VALIDACIÓN DE FILTROS                     */
/* ========================================= */

const booleanQuery = z
  .enum(["true", "false"])
  .transform((value) => value === "true");

export const propertyFiltersSchema = z
  .object({
    search: z.string().trim().max(150).optional(),

    type: z.enum(PROPERTY_TYPES).optional(),

    operation: z.enum(PROPERTY_OPERATIONS).optional(),

    currency: z.enum(PROPERTY_CURRENCIES).optional(),

    status: z.enum(PROPERTY_STATUSES).optional(),

    city: z.string().trim().max(100).optional(),

    province: z.string().trim().max(100).optional(),

    neighborhood: z.string().trim().max(100).optional(),

    minPrice: z.coerce.number().finite().min(0).optional(),

    maxPrice: z.coerce.number().finite().min(0).optional(),

    rooms: z.coerce.number().int().min(0).optional(),

    bedrooms: z.coerce.number().int().min(0).optional(),

    bathrooms: z.coerce.number().int().min(0).optional(),

    garages: z.coerce.number().int().min(0).optional(),

    minSurface: z.coerce.number().finite().min(0).optional(),

    maxSurface: z.coerce.number().finite().min(0).optional(),

    featured: booleanQuery.optional(),

    active: booleanQuery.optional(),

    page: z.coerce.number().int().min(1).max(10000).default(1),

    limit: z.coerce.number().int().min(1).max(100).default(12),

    sort: z
      .enum([
        "newest",
        "oldest",
        "price_asc",
        "price_desc",
        "surface_desc",
        "most_viewed",
      ])
      .default("newest"),

    north: z.coerce.number().min(-90).max(90).optional(),

    south: z.coerce.number().min(-90).max(90).optional(),

    east: z.coerce.number().min(-180).max(180).optional(),

    west: z.coerce.number().min(-180).max(180).optional(),

    admin: booleanQuery.optional(),
  })
  .superRefine((data, ctx) => {
    if (
      data.minPrice !== undefined &&
      data.maxPrice !== undefined &&
      data.minPrice > data.maxPrice
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["minPrice"],
        message: "El precio mínimo supera al máximo",
      });
    }

    if (
      data.minSurface !== undefined &&
      data.maxSurface !== undefined &&
      data.minSurface > data.maxSurface
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["minSurface"],
        message: "La superficie mínima supera a la máxima",
      });
    }

    const bounds = [data.north, data.south, data.east, data.west];

    const definedBounds = bounds.filter((value) => value !== undefined).length;

    if (definedBounds > 0 && definedBounds !== 4) {
      ctx.addIssue({
        code: "custom",
        path: ["north"],
        message: "Deben enviarse los cuatro límites del mapa",
      });
    }

    if (
      data.north !== undefined &&
      data.south !== undefined &&
      data.east !== undefined &&
      data.west !== undefined &&
      (data.north <= data.south || data.east <= data.west)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["north"],
        message: "Los límites geográficos no son válidos",
      });
    }
  });

export type CreatePropertyInput = z.infer<typeof createPropertySchema>;

export type UpdatePropertyInput = z.infer<typeof updatePropertySchema>;

export type PropertyFiltersInput = z.infer<typeof propertyFiltersSchema>;
