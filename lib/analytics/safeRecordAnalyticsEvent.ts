import "server-only";

import { recordAnalyticsEvent } from "./recordAnalyticsEvent";

type AnalyticsInput = Parameters<typeof recordAnalyticsEvent>[0];

/* ========================================= */
/* REGISTRAR SIN INTERRUMPIR LA OPERACIÓN    */
/* ========================================= */

export async function safeRecordAnalyticsEvent(
  input: AnalyticsInput,
): Promise<void> {
  try {
    await recordAnalyticsEvent(input);
  } catch (error) {
    console.warn(
      "No se pudo registrar el evento de analíticas:",

      input.event,

      error instanceof Error ? error.name : "UnknownError",
    );
  }
}
