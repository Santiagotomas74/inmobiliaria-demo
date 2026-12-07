"use client";

import { useEffect, useState } from "react";

import { createPortal } from "react-dom";

import { X } from "lucide-react";

import { FaWhatsapp } from "react-icons/fa6";

import { usePublicSettings } from "@/context/PublicSettingsContext";

import { getWhatsAppUrl } from "../shared/publicUtils";

import { trackAnalyticsEvent } from "@/services/analyticsService";

/* ========================================= */
/* COMPONENTE PRINCIPAL                      */
/* ========================================= */

export default function WhatsAppButton() {
  const settings = usePublicSettings();

  const [open, setOpen] = useState(false);

  const [mounted, setMounted] = useState(false);

  /* ======================================= */
  /* CONFIGURACIÓN                           */
  /* ======================================= */

  const businessName = settings.general.businessName || "Inmobiliaria";

  const whatsappNumber = settings.contact.whatsapp?.trim() || "";

  const whatsappMessage =
    settings.contact.whatsappMessage?.trim() ||
    "Hola, quisiera recibir información sobre sus propiedades.";

  const whatsappUrl = getWhatsAppUrl(whatsappNumber, whatsappMessage);

  const isVisible = settings.website.showWhatsAppButton !== false;

  /* ======================================= */
  /* MONTAJE DEL COMPONENTE                  */
  /* ======================================= */

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setMounted(true);
    });

    return () => cancelAnimationFrame(frame);
  }, []);

  /* ======================================= */
  /* CERRAR CON ESCAPE                       */
  /* ======================================= */

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  /* ======================================= */
  /* REGISTRAR ESTADÍSTICAS                  */
  /* ======================================= */

  function handleWhatsAppClick() {
    void trackAnalyticsEvent({
      event: "whatsapp_click",

      propertyId: null,

      source: "floating_whatsapp",
    });

    setOpen(false);
  }

  /* ======================================= */
  /* VALIDAR VISIBILIDAD                     */
  /* ======================================= */
  console.log("DEBUG WHATSAPP:", {
    mounted,
    isVisible,
    whatsappNumber,
    whatsappUrl,
    showWhatsAppButton: settings.website.showWhatsAppButton,
  });

  if (!mounted || !isVisible || !whatsappUrl) {
    return null;
  }

  /* ======================================= */
  /* RENDERIZADO                             */
  /* ======================================= */

  return createPortal(
    <div
      className="
        pointer-events-none fixed z-[9999]
        flex flex-col items-end gap-4
        bottom-[max(20px,env(safe-area-inset-bottom))]
        right-4
        sm:bottom-7 sm:right-7
      "
    >
      {/* =================================== */}
      {/* VENTANA DE CONTACTO                 */}
      {/* =================================== */}

      {open && (
        <div
          id="whatsapp-contact-panel"
          role="region"
          aria-label="Contacto por WhatsApp"
          className="
            pointer-events-auto
            w-[calc(100vw-32px)] max-w-80
            overflow-hidden rounded-2xl
            border border-slate-200
            bg-white shadow-2xl
          "
        >
          {/* ================================= */}
          {/* ENCABEZADO                        */}
          {/* ================================= */}

          <div className="flex items-center gap-3 bg-[#075e54] p-4 text-white">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15">
              <FaWhatsapp size={26} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{businessName}</p>

              <p className="mt-1 text-xs text-white/75">Atención al cliente</p>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar WhatsApp"
              className="shrink-0 rounded-full p-1.5 transition-colors hover:bg-white/10"
            >
              <X size={20} />
            </button>
          </div>

          {/* ================================= */}
          {/* MENSAJE                           */}
          {/* ================================= */}

          <div className="bg-[#efeae2] p-5">
            <div className="rounded-xl rounded-tl-none bg-white p-4 shadow-sm">
              <p className="text-sm font-medium text-slate-700">¡Hola! 👋</p>

              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                ¿Estás buscando una propiedad o necesitás asesoramiento?
              </p>

              <p className="mt-2 text-sm text-slate-600">
                Estamos para ayudarte.
              </p>
            </div>
          </div>

          {/* ================================= */}
          {/* INICIAR CONVERSACIÓN              */}
          {/* ================================= */}

          <div className="p-4">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleWhatsAppClick}
              className="
                flex items-center justify-center gap-2
                rounded-xl bg-[#128c4a]
                px-4 py-3.5
                text-sm font-semibold text-white
                transition-colors hover:bg-[#087c3d]
              "
            >
              <FaWhatsapp size={20} />
              Iniciar conversación
            </a>
          </div>
        </div>
      )}

      {/* =================================== */}
      {/* BOTÓN FLOTANTE                      */}
      {/* =================================== */}

      <button
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        aria-label={
          open ? "Cerrar contacto por WhatsApp" : "Contactar por WhatsApp"
        }
        aria-expanded={open}
        aria-controls={open ? "whatsapp-contact-panel" : undefined}
        title="Contactar por WhatsApp"
        className="
          pointer-events-auto group
          flex h-[58px] w-[58px]
          shrink-0 items-center justify-center
          rounded-full bg-[#25d366]
          text-white shadow-xl
          transition-all duration-200
          hover:scale-105 hover:bg-[#20bd5a]
          active:scale-95
          sm:h-16 sm:w-16
        "
      >
        {open ? <X size={29} /> : <FaWhatsapp size={34} />}
      </button>
    </div>,

    document.body,
  );
}
