"use client";

import type { PublicAnalyticsInput } from "@/types/analytics";

/* ========================================= */
/* CONFIGURACIÓN                             */
/* ========================================= */

const API_URL = "/api/public/analytics";

const SESSION_STORAGE_KEY = "inmobiliaria-demo:analytics-session";

let fallbackSessionId: string | null = null;

/* ========================================= */
/* GENERAR IDENTIFICADOR                     */
/* ========================================= */

function generateSessionId(): string {
  if (typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  const bytes = new Uint8Array(16);

  crypto.getRandomValues(bytes);

  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

/* ========================================= */
/* OBTENER SESIÓN                            */
/* ========================================= */

export function getAnalyticsSessionId(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const existing = window.sessionStorage.getItem(SESSION_STORAGE_KEY);

    if (existing && /^[a-zA-Z0-9_-]{16,100}$/.test(existing)) {
      return existing;
    }

    const sessionId = generateSessionId();

    window.sessionStorage.setItem(SESSION_STORAGE_KEY, sessionId);

    return sessionId;
  } catch {
    // Alternativa cuando el navegador
    // bloquea sessionStorage.

    try {
      if (!fallbackSessionId) {
        fallbackSessionId = generateSessionId();
      }

      return fallbackSessionId;
    } catch {
      return null;
    }
  }
}

/* ========================================= */
/* REGISTRAR EVENTO                          */
/* ========================================= */

export async function trackAnalyticsEvent(
  input: PublicAnalyticsInput,
): Promise<void> {
  if (typeof window === "undefined") {
    return;
  }

  try {
    const sessionId = input.sessionId ?? getAnalyticsSessionId();

    if (input.event === "property_view" && !sessionId) {
      return;
    }

    const payload = {
      event: input.event,

      propertyId: input.propertyId ?? null,

      sessionId,

      source: input.source ?? "other",
    };

    await fetch(API_URL, {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify(payload),

      cache: "no-store",

      keepalive: true,
    });
  } catch {
    // Un error de analíticas no debe
    // afectar la experiencia del visitante.
  }
}
