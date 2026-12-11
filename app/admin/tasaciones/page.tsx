import { Suspense } from "react";

import ValuationsView from "@/components/admin/valuations/ValuationsView";

export default function ValuationsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[400px] items-center justify-center text-sm text-slate-500">
          Cargando tasaciones...
        </div>
      }
    >
      <ValuationsView />
    </Suspense>
  );
}
