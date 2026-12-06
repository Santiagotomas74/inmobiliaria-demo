"use client";

import { useCallback } from "react";

import { trackAnalyticsEvent } from "@/services/analyticsService";

import type {
  AnalyticsSource,
  PublicAnalyticsEventType,
} from "@/types/analytics";

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

type UsePropertyAnalyticsOptions = {
  propertyId: string;

  source?: AnalyticsSource;
};

/* ========================================= */
/* HOOK                                      */
/* ========================================= */

export function usePropertyAnalytics({
  propertyId,

  source = "property_detail",
}: UsePropertyAnalyticsOptions) {
  /* ======================================= */
  /* REGISTRAR EVENTO                        */
  /* ======================================= */

  const trackEvent = useCallback(
    (event: PublicAnalyticsEventType) => {
      if (!propertyId) {
        return;
      }

      void trackAnalyticsEvent({
        event,

        propertyId,

        source,
      });
    },
    [propertyId, source],
  );

  /* ======================================= */
  /* REGISTRAR VISITA                        */
  /* ======================================= */

  const trackView = useCallback(() => {
    trackEvent("property_view");
  }, [trackEvent]);

  /* ======================================= */
  /* REGISTRAR WHATSAPP                      */
  /* ======================================= */

  const trackWhatsApp = useCallback(() => {
    trackEvent("whatsapp_click");
  }, [trackEvent]);

  /* ======================================= */
  /* REGISTRAR LLAMADA                       */
  /* ======================================= */

  const trackPhone = useCallback(() => {
    trackEvent("phone_click");
  }, [trackEvent]);

  /* ======================================= */
  /* REGISTRAR COMPARTIDO                    */
  /* ======================================= */

  const trackShare = useCallback(() => {
    trackEvent("property_share");
  }, [trackEvent]);

  /* ======================================= */
  /* REGISTRAR FAVORITO                      */
  /* ======================================= */

  const trackFavorite = useCallback(() => {
    trackEvent("favorite_add");
  }, [trackEvent]);

  /* ======================================= */
  /* RETORNO                                 */
  /* ======================================= */

  return {
    trackEvent,

    trackView,

    trackWhatsApp,

    trackPhone,

    trackShare,

    trackFavorite,
  };
}
