"use client";

import Link from "next/link";

import {
  CheckCircle2,
  PhoneCall,
  ClipboardCheck,
  ArrowRight,
  Plus,
} from "lucide-react";

type Props = {
  name: string;
  onReset: () => void;
};

export default function ValuationSuccess({ name, onReset }: Props) {
  const firstName = name.trim().split(/\s+/)[0] || "";

  return (
    <div
      role="status"
      className="flex flex-col items-center rounded-3xl border border-slate-200 bg-white p-7 text-center shadow-sm sm:p-12"
    >
      {/* ICONO */}

      <div className="flex h-24 w-24 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
        <CheckCircle2 size={52} strokeWidth={1.6} />
      </div>

      {/* MENSAJE */}

      <h2 className="mt-7 text-3xl font-bold text-brand-primary">
        ¡Solicitud enviada!
      </h2>

      <p className="mt-4 max-w-md text-base leading-relaxed text-slate-600">
        Gracias{firstName ? `, ${firstName}` : ""}. Recibimos correctamente tu
        solicitud de tasación.
      </p>

      {/* PRÓXIMOS PASOS */}

      <div className="mt-8 w-full max-w-lg rounded-2xl border border-slate-200 bg-slate-50 p-6 text-left">
        <h3 className="mb-5 font-bold text-brand-primary">
          ¿Qué sucede ahora?
        </h3>

        <div className="space-y-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand-primary">
              <ClipboardCheck size={21} />
            </div>

            <div>
              <h4 className="text-sm font-semibold text-slate-800">
                Revisaremos tu solicitud
              </h4>

              <p className="mt-1 text-sm leading-relaxed text-slate-500">
                Nuestro equipo analizará los datos que nos proporcionaste.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand-primary">
              <PhoneCall size={21} />
            </div>

            <div>
              <h4 className="text-sm font-semibold text-slate-800">
                Nos comunicaremos con vos
              </h4>

              <p className="mt-1 text-sm leading-relaxed text-slate-500">
                Coordinaremos los próximos pasos para evaluar tu inmueble.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ACCIONES */}

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-3 text-sm font-semibold text-white hover:opacity-90"
        >
          Volver al inicio
          <ArrowRight size={17} />
        </Link>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Plus size={17} />
          Nueva solicitud
        </button>
      </div>
    </div>
  );
}
