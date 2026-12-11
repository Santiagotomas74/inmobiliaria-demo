import type { MetadataRoute } from "next";

/* ========================================= */
/* PWA MANIFEST                              */
/* ========================================= */

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/admin",

    name: "Inmobiliaria Demo - Administración",

    short_name: "Inmobiliaria",

    description:
      "Panel administrativo para la gestión de propiedades, consultas, tasaciones, agenda y notificaciones.",

    lang: "es-AR",

    dir: "ltr",

    start_url: "/admin",

    scope: "/admin",

    display: "standalone",

    orientation: "any",

    background_color: "#f8fafc",

    theme_color: "#111c2e",

    categories: ["business", "productivity"],

    prefer_related_applications: false,

    icons: [
      {
        src: "/icon-192.png",

        sizes: "192x192",

        type: "image/png",

        purpose: "any",
      },
      {
        src: "/icon-512.png",

        sizes: "512x512",

        type: "image/png",

        purpose: "any",
      },
      {
        src: "/icon-maskable-512.png",

        sizes: "512x512",

        type: "image/png",

        purpose: "maskable",
      },
    ],

    shortcuts: [
      {
        name: "Propiedades",

        short_name: "Propiedades",

        description: "Administrar propiedades publicadas",

        url: "/admin/propiedades",
      },
      {
        name: "Consultas",

        short_name: "Consultas",

        description: "Consultar mensajes de clientes",

        url: "/admin/consultas",
      },
      {
        name: "Tasaciones",

        short_name: "Tasaciones",

        description: "Administrar solicitudes de tasación",

        url: "/admin/tasaciones",
      },
      {
        name: "Agenda",

        short_name: "Agenda",

        description: "Consultar visitas y reuniones",

        url: "/admin/agenda",
      },
    ],
  };
}
