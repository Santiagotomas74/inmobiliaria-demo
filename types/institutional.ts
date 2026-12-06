/* ========================================= */
/* ICONOS DISPONIBLES                        */
/* ========================================= */

export const INSTITUTIONAL_ICONS = [
  "house",
  "key",
  "building",
  "handshake",
  "shield",
  "heart",
  "target",
  "users",
  "chart",
  "clipboard",
  "award",
  "clock",
  "map",
  "briefcase",
  "check",
] as const;

export type InstitutionalIcon = (typeof INSTITUTIONAL_ICONS)[number];

/* ========================================= */
/* IMÁGENES                                  */
/* ========================================= */

export interface InstitutionalImage {
  url: string;
  publicId: string;
}

/* ========================================= */
/* PRESENTACIÓN                              */
/* ========================================= */

export interface InstitutionalHero {
  title: string;
  subtitle: string;
  image: InstitutionalImage;
}

/* ========================================= */
/* HISTORIA                                  */
/* ========================================= */

export interface InstitutionalHistory {
  title: string;
  description: string;
  image: InstitutionalImage;
}

/* ========================================= */
/* MISIÓN Y VISIÓN                           */
/* ========================================= */

export interface InstitutionalPhilosophy {
  missionTitle: string;
  missionDescription: string;

  visionTitle: string;
  visionDescription: string;
}

/* ========================================= */
/* VALORES Y SERVICIOS                       */
/* ========================================= */

export interface InstitutionalItem {
  id: string;

  title: string;

  description: string;

  icon: InstitutionalIcon;

  active: boolean;
}

/* ========================================= */
/* VISIBILIDAD                               */
/* ========================================= */

export interface InstitutionalVisibility {
  showHistory: boolean;

  showPhilosophy: boolean;

  showValues: boolean;

  showServices: boolean;

  showOffice: boolean;

  showContact: boolean;
}

/* ========================================= */
/* DATOS INSTITUCIONALES                     */
/* ========================================= */

export interface InstitutionalData {
  hero: InstitutionalHero;

  history: InstitutionalHistory;

  philosophy: InstitutionalPhilosophy;

  values: InstitutionalItem[];

  services: InstitutionalItem[];

  visibility: InstitutionalVisibility;
}

/* ========================================= */
/* DOCUMENTO                                 */
/* ========================================= */

export interface Institutional extends InstitutionalData {
  _id?: string;

  key: "main";

  createdAt?: string;

  updatedAt?: string;
}

/* ========================================= */
/* RESPUESTA API                             */
/* ========================================= */

export interface InstitutionalResponse {
  success: boolean;

  message?: string;

  data?: Institutional;
}

/* ========================================= */
/* INFORMACIÓN PÚBLICA                       */
/* ========================================= */

export type PublicInstitutional = Omit<
  InstitutionalData,
  "hero" | "history"
> & {
  hero: Omit<InstitutionalHero, "image"> & {
    image: {
      url: string;
    };
  };

  history: Omit<InstitutionalHistory, "image"> & {
    image: {
      url: string;
    };
  };
};
