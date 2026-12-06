"use client";

import { useEffect, useRef } from "react";

import { usePropertyAnalytics } from "@/hooks/usePropertyAnalytics";

/* ========================================= */
/* PROPS                                     */
/* ========================================= */

type Props = {
  propertyId: string;
};

/* ========================================= */
/* COMPONENTE                                */
/* ========================================= */

export default function PropertyViewTracker({ propertyId }: Props) {
  const trackedPropertyRef = useRef<string | null>(null);

  const { trackView } = usePropertyAnalytics({
    propertyId,

    source: "property_detail",
  });

  /* ======================================= */
  /* REGISTRAR VISITA                        */
  /* ======================================= */

  useEffect(() => {
    if (!propertyId) {
      return;
    }

    if (trackedPropertyRef.current === propertyId) {
      return;
    }

    trackedPropertyRef.current = propertyId;

    trackView();
  }, [propertyId, trackView]);

  return null;
}
