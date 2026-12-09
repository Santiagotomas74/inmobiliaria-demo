import "server-only";

import { connectDB } from "@/lib/mongodb";

import Property from "@/models/Property";
import Settings from "@/models/Settings";
import Institutional from "@/models/Institutional";

/* ========================================= */
/* ESCAPAR EXPRESIONES REGULARES             */
/* ========================================= */

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/* ========================================= */
/* COMPROBAR REFERENCIAS                     */
/* ========================================= */

export async function isImageInUse(publicId: string): Promise<boolean> {
  await connectDB();

  const imageUrlPattern = new RegExp(
    `/${escapeRegex(publicId)}(?:\\.[a-zA-Z0-9]+)?(?:\\?|$)`,
  );

  const [property, settings, institutional] = await Promise.all([
    /* =================================== */
    /* PROPIEDADES                         */
    /* =================================== */

    Property.exists({
      $or: [
        {
          "images.publicId": publicId,
        },
        {
          "images.url": imageUrlPattern,
        },
        {
          mainImage: imageUrlPattern,
        },
      ],
    }),

    /* =================================== */
    /* CONFIGURACIÓN GENERAL               */
    /* =================================== */

    Settings.exists({
      $or: [
        {
          "branding.logo.publicId": publicId,
        },
        {
          "branding.logo.url": imageUrlPattern,
        },
        {
          "branding.favicon.publicId": publicId,
        },
        {
          "branding.favicon.url": imageUrlPattern,
        },
        {
          "website.heroImage.publicId": publicId,
        },
        {
          "website.heroImage.url": imageUrlPattern,
        },
        {
          "website.aboutImage.publicId": publicId,
        },
        {
          "website.aboutImage.url": imageUrlPattern,
        },
      ],
    }),

    /* =================================== */
    /* CONTENIDO INSTITUCIONAL             */
    /* =================================== */

    Institutional.exists({
      $or: [
        {
          "hero.image.publicId": publicId,
        },
        {
          "hero.image.url": imageUrlPattern,
        },
        {
          "history.image.publicId": publicId,
        },
        {
          "history.image.url": imageUrlPattern,
        },
      ],
    }),
  ]);

  return Boolean(property || settings || institutional);
}
