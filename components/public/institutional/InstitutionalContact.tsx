"use client";

import Link from "next/link";

import { ArrowRight, MessageCircle, ClipboardList } from "lucide-react";

import { FaWhatsapp } from "react-icons/fa6";

import { usePublicSettings } from "@/context/PublicSettingsContext";

export default function InstitutionalContact() {
  const settings = usePublicSettings();

  const { contact, website } = settings;

  const whatsappNumber = contact.whatsapp.replace(/\D/g, "");

  const whatsappMessage =
    contact.whatsappMessage ||
    "Hola, quisiera recibir más información sobre sus servicios inmobiliarios.";

  const whatsappUrl = /^[1-9]\d{7,14}$/.test(whatsappNumber)
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
        whatsappMessage,
      )}`
    : "";

  return (
    <section className="relative isolate overflow-hidden bg-brand-primary py-16 text-white sm:py-20">
      {/* DECORACIÓN */}

      <div
        aria-hidden="true"
        className="absolute -left-24 -top-24 -z-10 h-80 w-80 rounded-full border-[45px] border-white/5"
      />

      <div
        aria-hidden="true"
        className="absolute -bottom-32 -right-24 -z-10 h-96 w-96 rounded-full border-[60px] border-white/5"
      />

      {/* CONTENIDO */}

      <div className="mx-auto max-w-4xl px-5 text-center sm:px-8">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/10">
          <MessageCircle size={30} strokeWidth={1.7} />
        </div>

        <h2 className="mt-6 text-3xl font-bold sm:text-4xl lg:text-5xl">
          ¿Cómo podemos ayudarte?
        </h2>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg">
          Ya sea que estés buscando una propiedad, quieras vender, alquilar o
          conocer el valor de tu inmueble, estamos para acompañarte.
        </p>

        <div className="mt-9 flex flex-wrap justify-center gap-3">
          {/* CONTACTO */}

          <Link
            href="/contacto"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-brand-primary transition-colors hover:bg-slate-100"
          >
            Contactanos
            <ArrowRight size={17} />
          </Link>

          {/* WHATSAPP */}

          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
            >
              <FaWhatsapp size={19} />
              WhatsApp
            </a>
          )}

          {/* TASACIONES */}

          {website.showValuationSection && (
            <Link
              href="/tasaciones"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/40 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              <ClipboardList size={17} />
              Solicitar tasación
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
