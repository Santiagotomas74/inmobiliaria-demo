import "server-only";

import { connectDB } from "@/lib/mongodb";

import AnalyticsEvent from "@/models/AnalyticsEvent";

import type { AnalyticsEventType, AnalyticsSource } from "@/types/analytics";

/* ========================================= */
/* CONFIGURACIÓN                             */
/* ========================================= */

const VIEW_INTERVAL_MS = 30 * 60 * 1000;

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

type RecordAnalyticsEventInput = {
  event: AnalyticsEventType;

  propertyId?: string | null;

  sessionId?: string | null;

  source?: AnalyticsSource;
};

type RecordAnalyticsEventResult = {
  recorded: boolean;

  duplicate: boolean;
};

/* ========================================= */
/* GENERAR CLAVE DE DEDUPLICACIÓN            */
/* ========================================= */

function getDeduplicationKey(input: RecordAnalyticsEventInput): string | null {
  if (
    input.event !== "property_view" ||
    !input.propertyId ||
    !input.sessionId
  ) {
    return null;
  }

  const timeBucket = Math.floor(Date.now() / VIEW_INTERVAL_MS);

  return [input.event, input.propertyId, input.sessionId, timeBucket].join(":");
}

/* ========================================= */
/* VERIFICAR ERROR DE DUPLICACIÓN            */
/* ========================================= */

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

/* ========================================= */
/* REGISTRAR EVENTO                          */
/* ========================================= */

export async function recordAnalyticsEvent(
  input: RecordAnalyticsEventInput,
): Promise<RecordAnalyticsEventResult> {
  await connectDB();

  const deduplicationKey = getDeduplicationKey(input);

  try {
    await AnalyticsEvent.create({
      event: input.event,

      propertyId: input.propertyId ?? null,

      sessionId: input.sessionId ?? null,

      source: input.source ?? "other",

      deduplicationKey,
    });

    return {
      recorded: true,

      duplicate: false,
    };
  } catch (error) {
    if (deduplicationKey && isDuplicateKeyError(error)) {
      return {
        recorded: false,

        duplicate: true,
      };
    }

    throw error;
  }
}
