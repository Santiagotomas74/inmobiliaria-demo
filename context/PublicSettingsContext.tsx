"use client";

import {
  createContext,
  useContext,
  type ReactNode,
  type CSSProperties,
} from "react";

import type { PublicSettings } from "@/types/publicSettings";

/* ========================================= */
/* CONTEXTO                                  */
/* ========================================= */

const PublicSettingsContext = createContext<PublicSettings | null>(null);

type Props = {
  settings: PublicSettings;
  children: ReactNode;
};

/* ========================================= */
/* PROVIDER                                  */
/* ========================================= */

export function PublicSettingsProvider({ settings, children }: Props) {
  const themeStyles = {
    "--brand-primary": settings.branding.primaryColor,

    "--brand-secondary": settings.branding.secondaryColor,

    "--brand-accent": settings.branding.accentColor,
  } as CSSProperties;

  return (
    <PublicSettingsContext.Provider value={settings}>
      <div style={themeStyles} className="public-site min-h-dvh">
        {children}
      </div>
    </PublicSettingsContext.Provider>
  );
}

/* ========================================= */
/* HOOK PERSONALIZADO                        */
/* ========================================= */

export function usePublicSettings() {
  const context = useContext(PublicSettingsContext);

  if (!context) {
    throw new Error(
      "usePublicSettings debe utilizarse dentro de PublicSettingsProvider",
    );
  }

  return context;
}
