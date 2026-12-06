"use client";

import Link from "next/link";

import { CheckCircle2, ArrowRight, MessageSquarePlus } from "lucide-react";

type Props = {
  name: string;
  onReset: () => void;
};

export default function ContactSuccess({ name, onReset }: Props) {
  const firstName = name.trim().split(/\s+/)[0] || "";

  return (
    <div
      role="status"
      className="flex min-h-[480px] flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-12"
    >
      <div className="flex h-24 w-24 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
        <CheckCircle2 size={52} strokeWidth={1.6} />
      </div>

      <h2 className="mt-7 text-3xl font-bold text-brand-primary">
        ¡Consulta enviada!
      </h2>

      <p className="mt-4 max-w-md text-base leading-relaxed text-slate-600">
        Gracias{firstName ? `, ${firstName}` : ""}. Recibimos tu consulta
        correctamente. Nuestro equipo se pondrá en contacto con vos a la
        brevedad.
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/propiedades"
          className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-3 text-sm font-semibold text-white hover:opacity-90"
        >
          Ver propiedades
          <ArrowRight size={17} />
        </Link>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <MessageSquarePlus size={17} />
          Nueva consulta
        </button>
      </div>
    </div>
  );
}
