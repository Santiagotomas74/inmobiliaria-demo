import type {
  SettingsData,
  BrandingSettingsData,
  WebsiteSettingsData,
} from "@/types/settings";

/* ========================================= */
/* IMAGEN PÚBLICA                            */
/* ========================================= */

export type PublicSettingsImage = {
  url: string;
};

/* ========================================= */
/* IDENTIDAD VISUAL                          */
/* ========================================= */

export type PublicBrandingSettings = Omit<
  BrandingSettingsData,
  "logo" | "favicon"
> & {
  logo: PublicSettingsImage;
  favicon: PublicSettingsImage;
};

/* ========================================= */
/* SITIO WEB                                 */
/* ========================================= */

export type PublicWebsiteSettings = Omit<
  WebsiteSettingsData,
  "heroImage" | "aboutImage"
> & {
  heroImage: PublicSettingsImage;
  aboutImage: PublicSettingsImage;
};

/* ========================================= */
/* CONFIGURACIÓN PÚBLICA                     */
/* ========================================= */

export type PublicSettings = Omit<SettingsData, "branding" | "website"> & {
  branding: PublicBrandingSettings;
  website: PublicWebsiteSettings;
};

/* ========================================= */
/* RESPUESTA DEL BACKEND                     */
/* ========================================= */

export type PublicSettingsResponse = {
  success: boolean;
  message?: string;
  data?: PublicSettings;
};
