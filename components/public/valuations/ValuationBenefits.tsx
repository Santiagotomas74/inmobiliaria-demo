"use client";

import Link from "next/link";

import {
  ClipboardList,
  PhoneCall,
  SearchCheck,
  FileCheck,
  ChartNoAxesCombined,
  Users,
  ShieldCheck,
  ArrowUpRight,
  MessageCircle,
} from "lucide-react";

import { FaWhatsapp } from "react-icons/fa6";
import { trackAnalyticsEvent } from "@/services/analyticsService";

import { usePublicSettings } from "@/context/PublicSettingsContext";

import { getWhatsAppUrl } from "@/components/public/shared/publicUtils";

/* ========================================= */
/* PROCESO                                   */
/* ========================================= */

const PROCESS = [
  {
    title: "Completá la solicitud",

    description: "Brindanos información sobre tu inmueble.",

    icon: ClipboardList,
  },
  {
    title: "Nos comunicamos con vos",

    description: "Revisamos los datos y coordinamos los próximos pasos.",

    icon: PhoneCall,
  },
  {
    title: "Evaluamos tu propiedad",

    description: "Analizamos sus características y el mercado inmobiliario.",

    icon: SearchCheck,
  },
  {
    title: "Recibí el asesoramiento",

    description: "Nuestro equipo te informará el resultado de la evaluación.",

    icon: FileCheck,
  },
];

/* ========================================= */
/* BENEFICIOS                                */
/* ========================================= */

const BENEFITS = [
  {
    title: "Análisis del mercado",

    description: "Evaluación de las características y el entorno.",

    icon: ChartNoAxesCombined,
  },
  {
    title: "Atención personalizada",

    description: "Asesoramiento durante todo el proceso.",

    icon: Users,
  },
  {
    title: "Confidencialidad",

    description: "Información destinada a gestionar tu solicitud.",

    icon: ShieldCheck,
  },
];

/* ========================================= */
/* COMPONENTE                                */
/* ========================================= */

export default function ValuationBenefits() {
  const settings = usePublicSettings();

  const whatsappUrl = getWhatsAppUrl(
    settings.contact.whatsapp,

    "Hola, quisiera recibir información sobre el servicio de tasaciones.",
  );

  function handleWhatsAppClick() {
    void trackAnalyticsEvent({
      event: "whatsapp_click",

      source: "valuation_page",
    });
  }

  return (
    <aside className="space-y-5">
      {/* PROCESO */}

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold text-brand-primary">
          ¿Cómo funciona?
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          Conocé los pasos de nuestro proceso de tasación.
        </p>

        <div className="mt-7">
          {PROCESS.map((item, index) => {
            const Icon = item.icon;

            const last = index === PROCESS.length - 1;

            return (
              <div key={item.title} className="relative flex items-start gap-4">
                {/* CONECTOR */}

                {!last && (
                  <div className="absolute bottom-0 left-[21px] top-11 w-px bg-slate-200" />
                )}

                {/* ICONO */}

                <div className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-primary/5 text-brand-primary">
                  <Icon size={21} />
                </div>

                {/* CONTENIDO */}

                <div className={last ? "pb-0" : "pb-7"}>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-brand-secondary">
                    Paso {index + 1}
                  </span>

                  <h3 className="mt-1 text-sm font-bold text-slate-800">
                    {item.title}
                  </h3>

                  <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* BENEFICIOS */}

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-bold text-brand-primary">
          Nuestro servicio
        </h3>

        <div className="mt-5 space-y-5">
          {BENEFITS.map((item) => {
            const Icon = item.icon;

            return (
              <div key={item.title} className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-primary/5 text-brand-primary">
                  <Icon size={20} />
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-slate-800">
                    {item.title}
                  </h4>

                  <p className="mt-1 text-sm leading-relaxed text-slate-500">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* CONTACTO */}

      {whatsappUrl ? (
        <div className="rounded-3xl bg-emerald-600 p-6 text-white">
          <FaWhatsapp size={34} />

          <h3 className="mt-4 text-xl font-bold">¿Tenés alguna duda?</h3>

          <p className="mt-3 text-sm leading-relaxed text-emerald-50">
            Comunicate con nuestro equipo para recibir más información sobre el
            servicio de tasaciones.
          </p>

          <a
            href={whatsappUrl}
            onClick={handleWhatsAppClick}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-emerald-700 hover:bg-emerald-50"
          >
            Consultar por WhatsApp
            <ArrowUpRight size={17} />
          </a>
        </div>
      ) : (
        <div className="rounded-3xl bg-brand-primary p-6 text-white">
          <MessageCircle size={32} />

          <h3 className="mt-4 text-xl font-bold">¿Tenés alguna duda?</h3>

          <p className="mt-3 text-sm leading-relaxed text-white/75">
            Contactanos para conocer más sobre nuestros servicios.
          </p>

          <Link
            href="/contacto"
            className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-brand-primary"
          >
            Contactanos
            <ArrowUpRight size={17} />
          </Link>
        </div>
      )}
    </aside>
  );
}
