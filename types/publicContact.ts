export const PUBLIC_CONTACT_TYPES = ["general", "propiedad", "visita"] as const;

export type PublicContactType = (typeof PUBLIC_CONTACT_TYPES)[number];

/* ========================================= */
/* DATOS DEL FORMULARIO                      */
/* ========================================= */

export interface PublicContactData {
  name: string;
  email: string;
  phone: string;
  type: PublicContactType;
  propertyId: string | null;
  message: string;
  acceptedPrivacy: boolean;

  // Campo antispam
  website: string;
}

/* ========================================= */
/* RESPUESTA DE LA API                       */
/* ========================================= */

export interface PublicContactResponse {
  success: boolean;
  message: string;

  errors?: Record<string, string[]>;
}

/* ========================================= */
/* PROPIEDAD RELACIONADA                     */
/* ========================================= */

export interface ContactRelatedProperty {
  _id: string;
  title: string;
  mainImage: string;
  city: string;
  province: string;
}
