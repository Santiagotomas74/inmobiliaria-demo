import type { Metadata } from "next";

import { Suspense } from "react";

import { CalendarDays, LoaderCircle } from "lucide-react";

import AgendaView from "@/components/admin/agenda/AgendaView";

/* ========================================= */
/* METADATA                                  */
/* ========================================= */

export const metadata: Metadata = {
  title: "Agenda",

  description: "Gestión de visitas, reuniones y compromisos inmobiliarios.",
};

/* ========================================= */
/* FALLBACK                                  */
/* ========================================= */

function AgendaFallback() {
  return (
    <div className="flex min-h-[450px] flex-col items-center justify-center gap-4">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
        <CalendarDays size={30} />
      </div>

      <div className="flex items-center gap-2 text-sm text-slate-500">
        <LoaderCircle size={17} className="animate-spin" />
        Cargando agenda...
      </div>
    </div>
  );
}

/* ========================================= */
/* PÁGINA                                    */
/* ========================================= */

export default function AgendaPage() {
  return (
    <Suspense fallback={<AgendaFallback />}>
      <AgendaView />
    </Suspense>
  );
}
