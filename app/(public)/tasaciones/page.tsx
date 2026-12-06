import type { Metadata } from "next";

import ValuationView from "@/components/public/valuations/ValuationView";

/* ========================================= */
/* METADATA                                  */
/* ========================================= */

export const metadata: Metadata = {
  title: "Tasaciones",

  description:
    "Solicitá una tasación de tu propiedad. Conocé el valor de mercado de tu inmueble y recibí asesoramiento inmobiliario personalizado.",
};

/* ========================================= */
/* PÁGINA                                    */
/* ========================================= */

export default function ValuationsPage() {
  return <ValuationView />;
}
