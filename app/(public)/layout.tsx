import { Suspense, type ReactNode } from "react";

import type { Metadata } from "next";

import { connection } from "next/server";

import { getPublicSettings } from "@/lib/public/getPublicSettings";

import { getPublicMetadata } from "@/lib/public/getPublicMetadata";
import { FavoritesProvider } from "@/context/FavoritesContext";

import { PublicSettingsProvider } from "@/context/PublicSettingsContext";

import TopBar from "@/components/public/layout/TopBar";

import Navbar from "@/components/public/layout/Navbar";

import Footer from "@/components/public/layout/Footer";

import WhatsAppButton from "@/components/public/layout/WhatsAppButton";

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

type Props = {
  children: ReactNode;
};

/* ========================================= */
/* METADATOS                                 */
/* ========================================= */

export async function generateMetadata(): Promise<Metadata> {
  return getPublicMetadata();
}

/* ========================================= */
/* CONTENIDO PÚBLICO                          */
/* ========================================= */

async function PublicContent({ children }: Props) {
  await connection();

  const settings = await getPublicSettings();

  return (
    <PublicSettingsProvider settings={settings}>
      <FavoritesProvider>
        <div className="flex min-h-dvh flex-col">
          {/* BARRA SUPERIOR */}

          <TopBar />

          {/* NAVEGACIÓN */}

          <Navbar />

          {/* CONTENIDO */}

          <main className="min-w-0 flex-1">{children}</main>

          {/* FOOTER */}

          <Footer />

          {/* WHATSAPP */}

          <WhatsAppButton />
        </div>
      </FavoritesProvider>
    </PublicSettingsProvider>
  );
}

/* ========================================= */
/* ESTADO DE CARGA                           */
/* ========================================= */

function PublicLoading() {
  return (
    <div className="flex min-h-dvh flex-col bg-white">
      {/* TOPBAR */}

      <div className="hidden h-10 animate-pulse bg-slate-900 lg:block" />

      {/* NAVBAR */}

      <div className="border-b border-slate-200">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-6">
          <div className="h-12 w-44 animate-pulse rounded-lg bg-slate-200" />

          <div className="hidden items-center gap-5 lg:flex">
            {Array.from({
              length: 5,
            }).map((_, index) => (
              <div
                key={index}
                className="h-4 w-16 animate-pulse rounded bg-slate-100"
              />
            ))}
          </div>

          <div className="h-10 w-24 animate-pulse rounded-lg bg-slate-200" />
        </div>
      </div>

      {/* CONTENIDO */}

      <div className="flex flex-1 items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-slate-800" />

          <p className="text-sm text-slate-500">Cargando sitio...</p>
        </div>
      </div>
    </div>
  );
}

/* ========================================= */
/* LAYOUT PRINCIPAL                          */
/* ========================================= */

export default function PublicLayout({ children }: Props) {
  return (
    <Suspense fallback={<PublicLoading />}>
      <PublicContent>{children}</PublicContent>
    </Suspense>
  );
}
