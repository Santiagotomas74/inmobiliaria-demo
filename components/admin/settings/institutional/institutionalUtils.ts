import type {
  InstitutionalIcon,
  InstitutionalData,
} from "@/types/institutional";

/* ========================================= */
/* ICONOS COMPARTIDOS                        */
/* ========================================= */

export { INSTITUTIONAL_ICON_MAP } from "@/components/shared/institutional/institutionalIcons";

/* ========================================= */
/* ETIQUETAS                                 */
/* ========================================= */

export const INSTITUTIONAL_ICON_LABELS: Record<InstitutionalIcon, string> = {
  house: "Casa",
  key: "Llave",
  building: "Edificio",
  handshake: "Acuerdo",
  shield: "Seguridad",
  heart: "Compromiso",
  target: "Objetivo",
  users: "Personas",
  chart: "Estadísticas",
  clipboard: "Documentación",
  award: "Reconocimiento",
  clock: "Tiempo",
  map: "Ubicación",
  briefcase: "Profesionalismo",
  check: "Verificación",
};

/* ========================================= */
/* VISIBILIDAD                               */
/* ========================================= */

export const VISIBILITY_OPTIONS = [
  {
    key: "showHistory",
    label: "Historia de la inmobiliaria",
    description: "Presentación y trayectoria de la empresa.",
  },
  {
    key: "showPhilosophy",
    label: "Misión y visión",
    description: "Objetivos y filosofía institucional.",
  },
  {
    key: "showValues",
    label: "Valores institucionales",
    description: "Principios que representan a la empresa.",
  },
  {
    key: "showServices",
    label: "Servicios",
    description: "Servicios ofrecidos por la inmobiliaria.",
  },
  {
    key: "showOffice",
    label: "Nuestra oficina",
    description: "Ubicación, mapa y horarios de atención.",
  },
  {
    key: "showContact",
    label: "Sección de contacto",
    description: "Invitación a contactar con la inmobiliaria.",
  },
] as const;

/* ========================================= */
/* EXTRAER DATOS                             */
/* ========================================= */

export function extractInstitutionalData(
  data: InstitutionalData,
): InstitutionalData {
  return structuredClone({
    hero: data.hero,
    history: data.history,
    philosophy: data.philosophy,
    values: data.values,
    services: data.services,
    visibility: data.visibility,
  });
}

/* ========================================= */
/* IMÁGENES                                  */
/* ========================================= */

export function getInstitutionalImages(data: InstitutionalData) {
  return [data.hero.image, data.history.image].filter((image) =>
    Boolean(image.publicId),
  );
}
