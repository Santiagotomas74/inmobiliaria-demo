import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { connectDB } from "@/lib/mongodb";

import Institutional from "@/models/Institutional";

import { DEFAULT_INSTITUTIONAL } from "@/config/defaultInstitutional";

import type { PublicInstitutional } from "@/types/institutional";

/* ========================================= */
/* OBTENER CONTENIDO PÚBLICO                 */
/* ========================================= */

export async function getPublicInstitutional(): Promise<PublicInstitutional> {
  "use cache";

  cacheLife("minutes");

  cacheTag("public-institutional");

  await connectDB();

  const document = await Institutional.findOne({
    key: "main",
  }).lean();

  const data = document ?? DEFAULT_INSTITUTIONAL;

  /* ========================================= */
  /* SERIALIZAR INFORMACIÓN PÚBLICA            */
  /* ========================================= */

  return {
    hero: {
      title: data.hero.title,

      subtitle: data.hero.subtitle,

      image: {
        url: data.hero.image.url,
      },
    },

    history: {
      title: data.history.title,

      description: data.history.description,

      image: {
        url: data.history.image.url,
      },
    },

    philosophy: {
      missionTitle: data.philosophy.missionTitle,

      missionDescription: data.philosophy.missionDescription,

      visionTitle: data.philosophy.visionTitle,

      visionDescription: data.philosophy.visionDescription,
    },

    values: data.values
      .filter((item) => item.active)
      .map((item) => ({
        id: item.id,

        title: item.title,

        description: item.description,

        icon: item.icon,

        active: item.active,
      })),

    services: data.services
      .filter((item) => item.active)
      .map((item) => ({
        id: item.id,

        title: item.title,

        description: item.description,

        icon: item.icon,

        active: item.active,
      })),

    visibility: {
      showHistory: data.visibility.showHistory,

      showPhilosophy: data.visibility.showPhilosophy,

      showValues: data.visibility.showValues,

      showServices: data.visibility.showServices,

      showOffice: data.visibility.showOffice,

      showContact: data.visibility.showContact,
    },
  };
}
