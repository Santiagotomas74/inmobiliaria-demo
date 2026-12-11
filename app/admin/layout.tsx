import type { Metadata, Viewport } from "next";

import type { ReactNode } from "react";

import AdminLayoutClient from "@/components/admin/layout/AdminLayoutClient";

/* ========================================= */
/* METADATA ADMINISTRATIVA                   */
/* ========================================= */

export const metadata: Metadata = {
  title: {
    default: "Panel administrativo | Inmobiliaria",

    template: "%s | Inmobiliaria",
  },

  description:
    "Panel administrativo para la gestión de propiedades, consultas, tasaciones, agenda y notificaciones.",

  applicationName: "Inmobiliaria",

  /* ======================================= */
  /* PWA                                     */
  /* ======================================= */

  manifest: "/manifest.webmanifest",

  /* ======================================= */
  /* APPLE WEB APP                           */
  /* ======================================= */

  appleWebApp: {
    capable: true,

    title: "Inmobiliaria",

    statusBarStyle: "default",
  },

  /* ======================================= */
  /* ICONS                                   */
  /* ======================================= */

  icons: {
    icon: [
      {
        url: "/icon-192.png",

        sizes: "192x192",

        type: "image/png",
      },
      {
        url: "/icon-512.png",

        sizes: "512x512",

        type: "image/png",
      },
    ],

    apple: [
      {
        url: "/apple-touch-icon.png",

        sizes: "180x180",

        type: "image/png",
      },
    ],
  },

  /* ======================================= */
  /* SEO ADMINISTRATIVO                      */
  /* ======================================= */

  robots: {
    index: false,

    follow: false,

    nocache: true,

    googleBot: {
      index: false,

      follow: false,

      noimageindex: true,
    },
  },
};

/* ========================================= */
/* VIEWPORT                                  */
/* ========================================= */

export const viewport: Viewport = {
  width: "device-width",

  initialScale: 1,

  themeColor: "#111c2e",
};

/* ========================================= */
/* PROPS                                     */
/* ========================================= */

type Props = {
  children: ReactNode;
};

/* ========================================= */
/* ADMIN LAYOUT SERVER                       */
/* ========================================= */

export default function AdminLayout({ children }: Props) {
  return <AdminLayoutClient>{children}</AdminLayoutClient>;
}
