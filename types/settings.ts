export type SettingsImage = {
  url: string;
  publicId: string;
};

/* ========================================= */
/* INFORMACIÓN GENERAL                       */
/* ========================================= */

export type GeneralSettingsData = {
  businessName: string;
  legalName: string;
  licenseNumber: string;
  slogan: string;
  description: string;
};

/* ========================================= */
/* IDENTIDAD VISUAL                          */
/* ========================================= */

export type BrandingSettingsData = {
  logo: SettingsImage;
  favicon: SettingsImage;

  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
};

/* ========================================= */
/* CONTACTO                                  */
/* ========================================= */

export type ContactSettingsData = {
  phone: string;
  secondaryPhone: string;
  whatsapp: string;
  whatsappMessage: string;
  email: string;
  address: string;
  businessHours: string;
};

/* ========================================= */
/* REDES SOCIALES                            */
/* ========================================= */

export type SocialSettingsData = {
  instagram: string;
  facebook: string;
  tiktok: string;
  linkedin: string;
  youtube: string;
};

/* ========================================= */
/* SITIO WEB                                 */
/* ========================================= */

export type WebsiteSettingsData = {
  heroTitle: string;
  heroSubtitle: string;
  heroImage: SettingsImage;

  aboutTitle: string;
  aboutDescription: string;
  aboutImage: SettingsImage;

  seoTitle: string;
  seoDescription: string;

  showFeaturedProperties: boolean;
  showPropertyMap: boolean;
  showWhatsAppButton: boolean;
  showValuationSection: boolean;
};

/* ========================================= */
/* UBICACIÓN                                 */
/* ========================================= */

export type SettingsCoordinates = {
  lat: number;
  lng: number;
};

export type LocationSettingsData = {
  city: string;
  province: string;
  country: string;

  officeLocation: SettingsCoordinates | null;

  mapCenter: SettingsCoordinates;

  mapZoom: number;
};

/* ========================================= */
/* CONFIGURACIÓN COMPLETA                    */
/* ========================================= */

export type SettingsData = {
  general: GeneralSettingsData;
  branding: BrandingSettingsData;
  contact: ContactSettingsData;
  social: SocialSettingsData;
  website: WebsiteSettingsData;
  location: LocationSettingsData;
};

export type Settings = SettingsData & {
  _id?: string;
  key: "main";
  createdAt?: string;
  updatedAt?: string;
};

export type SettingsResponse = {
  success: boolean;
  message?: string;
  data?: Settings;
};

export type SettingsSection = keyof SettingsData;

export type SettingsSectionProps<T extends SettingsSection> = {
  data: SettingsData[T];

  onChange: (values: Partial<SettingsData[T]>) => void;

  disabled?: boolean;
};
