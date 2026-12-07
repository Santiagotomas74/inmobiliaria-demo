import type { Metadata } from "next";

import AnalyticsView from "@/components/admin/analytics/AnalyticsView";

export const metadata: Metadata = {
  title: "Estadísticas",

  description: "Panel de análisis y estadísticas de la inmobiliaria.",
};

/* ========================================= */
/* PÁGINA DE ESTADÍSTICAS                    */
/* ========================================= */

export default function AnalyticsPage() {
  return <AnalyticsView />;
}
