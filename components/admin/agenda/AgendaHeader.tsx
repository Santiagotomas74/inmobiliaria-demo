"use client";

import { CalendarDays, Plus, RefreshCw } from "lucide-react";

type Props = {
  loading: boolean;
  onRefresh: () => void;
  onCreate?: () => void;
};

export default function AgendaHeader({ loading, onRefresh, onCreate }: Props) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      {/* TÍTULO */}

      <div className="flex min-w-0 items-start gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-blue-600">
          <CalendarDays size={25} />
        </div>

        <div className="min-w-0">
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Agenda inmobiliaria
          </h1>

          <p className="mt-1 text-xs leading-relaxed text-slate-500 sm:text-sm">
            Organizá tus visitas, reuniones y compromisos desde un único lugar.
          </p>
        </div>
      </div>

      {/* ACCIONES */}

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-xs font-medium text-slate-600 shadow-sm transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          Actualizar
        </button>

        <button
          type="button"
          onClick={onCreate}
          disabled={!onCreate}
          title={
            !onCreate
              ? "Disponible en la próxima etapa"
              : "Registrar compromiso"
          }
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={17} />
          Nuevo compromiso
        </button>
      </div>
    </header>
  );
}
