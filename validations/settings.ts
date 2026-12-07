import { z } from "zod";

/* ========================================= */
/* VALIDACIONES REUTILIZABLES                 */
/* ========================================= */

const optionalUrl = z.union([
  z.literal(""),
  z
    .url()
    .refine(
      (value) => /^https?:\/\//i.test(value),
      "La URL debe comenzar con http:// o https://",
    ),
]);

const optionalEmail = z.union([
  z.literal(""),
  z.email("El correo electrónico no es válido"),
]);

const colorSchema = z
  .string()
  .regex(/^#[0-9A-Fa-f]{6}$/, "El color debe tener formato hexadecimal");

const imageSchema = z.object({
  url: optionalUrl,

  publicId: z.string().max(500),
});

const coordinatesSchema = z.object({
  lat: z.number().finite().min(-90).max(90),

  lng: z.number().finite().min(-180).max(180),
});

/* ========================================= */
/* CONFIGURACIÓN GENERAL                     */
/* ========================================= */

export const generalSettingsSchema = z.object({
  businessName: z
    .string()
    .trim()
    .min(2, "Ingresá el nombre de la inmobiliaria")
    .max(120),

  legalName: z.string().trim().max(200),

  licenseNumber: z.string().trim().max(100),

  slogan: z.string().trim().max(200),

  description: z.string().trim().max(5000),
});

/* ========================================= */
/* IDENTIDAD VISUAL                          */
/* ========================================= */

export const brandingSettingsSchema = z.object({
  logo: imageSchema,

  favicon: imageSchema,

  primaryColor: colorSchema,

  secondaryColor: colorSchema,

  accentColor: colorSchema,
});

/* ========================================= */
/* CONTACTO                                  */
/* ========================================= */

export const contactSettingsSchema = z.object({
  phone: z.string().trim().max(40),

  secondaryPhone: z.string().trim().max(40),

  whatsapp: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || /^\+?[1-9]\d{7,14}$/.test(value),
      "Ingresá WhatsApp con código de país, sin espacios",
    ),

  whatsappMessage: z.string().max(1000),

  email: optionalEmail,

  address: z.string().trim().max(300),

  businessHours: z.string().trim().max(1000),
});

/* ========================================= */
/* REDES SOCIALES                            */
/* ========================================= */

export const socialSettingsSchema = z.object({
  instagram: optionalUrl,

  facebook: optionalUrl,

  tiktok: optionalUrl,

  linkedin: optionalUrl,

  youtube: optionalUrl,
});

/* ========================================= */
/* SITIO WEB                                 */
/* ========================================= */

export const websiteSettingsSchema = z.object({
  /* IMAGEN PRINCIPAL */

  heroTitle: z.string().trim().min(3, "Ingresá el título principal").max(200),

  heroSubtitle: z.string().max(500),

  heroImage: imageSchema,

  /* SOBRE NOSOTROS */

  aboutTitle: z.string().max(200),

  aboutDescription: z.string().max(10000),

  aboutImage: imageSchema.default({
    url: "",
    publicId: "",
  }),

  /* SEO */

  seoTitle: z.string().max(150),

  seoDescription: z.string().max(300),

  /* VISIBILIDAD */

  showFeaturedProperties: z.boolean(),

  showPropertyMap: z.boolean(),

  showWhatsAppButton: z.boolean(),

  showValuationSection: z.boolean(),
});

/* ========================================= */
/* UBICACIÓN                                 */
/* ========================================= */

export const locationSettingsSchema = z.object({
  city: z.string().trim().min(2).max(100),

  province: z.string().trim().min(2).max(100),

  country: z.string().trim().min(2).max(100),

  officeLocation: coordinatesSchema.nullable(),

  mapCenter: coordinatesSchema,

  mapZoom: z.number().int().min(5).max(19),
});

/* ========================================= */
/* CONFIGURACIÓN COMPLETA                    */
/* ========================================= */

export const settingsSchema = z.object({
  general: generalSettingsSchema,

  branding: brandingSettingsSchema,

  contact: contactSettingsSchema,

  social: socialSettingsSchema,

  website: websiteSettingsSchema,

  location: locationSettingsSchema,
});

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

export type UpdateSettingsInput = z.infer<typeof settingsSchema>;
