import type { Metadata } from "next";

import { Geist, Geist_Mono } from "next/font/google";

import "./globals.css";

/* ========================================= */
/* FONTS                                     */
/* ========================================= */

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/* ========================================= */
/* METADATA                                  */
/* ========================================= */

export const metadata: Metadata = {
  title: "Inmobiliaria Demo",

  description:
    "Plataforma inmobiliaria para la búsqueda, publicación y administración de propiedades.",
};

/* ========================================= */
/* ROOT LAYOUT                               */
/* ========================================= */

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es-AR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
