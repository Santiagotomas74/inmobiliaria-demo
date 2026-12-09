import {
  FaInstagram,
  FaFacebookF,
  FaYoutube,
  FaLinkedinIn,
  FaTiktok,
} from "react-icons/fa6";

import type { IconType } from "react-icons";

/* ========================================= */
/* NAVEGACIÓN                                */
/* ========================================= */

export const PUBLIC_NAVIGATION = [
  {
    label: "Inicio",
    href: "/",
  },
  {
    label: "Propiedades",
    href: "/propiedades",
  },
  {
    label: "Mapa",
    href: "/mapa",
  },
  {
    label: "Nosotros",
    href: "/nosotros",
  },
  {
    label: "Contacto",
    href: "/contacto",
  },
  {
    label: "Administración",
    href: "/admin",
  },
];

/* ========================================= */
/* REDES SOCIALES                            */
/* ========================================= */

export const SOCIAL_NETWORKS: {
  key: "instagram" | "facebook" | "youtube" | "linkedin" | "tiktok";

  label: string;
  icon: IconType;
}[] = [
  {
    key: "instagram",
    label: "Instagram",
    icon: FaInstagram,
  },
  {
    key: "facebook",
    label: "Facebook",
    icon: FaFacebookF,
  },
  {
    key: "youtube",
    label: "YouTube",
    icon: FaYoutube,
  },
  {
    key: "linkedin",
    label: "LinkedIn",
    icon: FaLinkedinIn,
  },
  {
    key: "tiktok",
    label: "TikTok",
    icon: FaTiktok,
  },
];

/* ========================================= */
/* VALIDAR ENLACES                           */
/* ========================================= */

export function isValidExternalUrl(value?: string | null): boolean {
  if (!value) return false;

  try {
    const url = new URL(value);

    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

/* ========================================= */
/* WHATSAPP                                  */
/* ========================================= */

/* ========================================= */
/* WHATSAPP                                  */
/* ========================================= */

export function getWhatsAppUrl(
  phone?: string | null,
  message = "",
): string | null {
  if (!phone?.trim()) {
    return null;
  }

  /* VALIDAR CARACTERES PERMITIDOS */

  if (!/^\+?[\d\s()-]+$/.test(phone.trim())) {
    return null;
  }

  /* NORMALIZAR NÚMERO */

  const digits = phone.replace(/\D/g, "");

  /* VALIDAR FORMATO INTERNACIONAL */

  if (!/^[1-9]\d{7,14}$/.test(digits)) {
    return null;
  }

  /* GENERAR ENLACE */

  const url = `https://wa.me/${digits}`;

  return message.trim()
    ? `${url}?text=${encodeURIComponent(message.trim())}`
    : url;
}
/* ========================================= */
/* TELÉFONO                                  */
/* ========================================= */

export function getPhoneUrl(phone?: string | null): string | null {
  if (!phone) return null;

  const normalized = phone.replace(/[^\d+]/g, "");

  return normalized ? `tel:${normalized}` : null;
}

/* ========================================= */
/* RUTA ACTIVA                               */
/* ========================================= */

export function isActiveRoute(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}
