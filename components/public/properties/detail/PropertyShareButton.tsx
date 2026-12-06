"use client";

import { useState } from "react";

import { Share2, LoaderCircle } from "lucide-react";

import { toast } from "sonner";

import { usePropertyAnalytics } from "@/hooks/usePropertyAnalytics";

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

type Props = {
  propertyId: string;

  title?: string;

  propertyTitle?: string;

  className?: string;
};

/* ========================================= */
/* COMPONENTE                                */
/* ========================================= */

export default function PropertyShareButton({
  propertyId,

  title,

  propertyTitle,

  className = "",
}: Props) {
  const [sharing, setSharing] = useState(false);

  const { trackShare } = usePropertyAnalytics({
    propertyId,

    source: "property_detail",
  });

  const shareTitle = propertyTitle || title || "Propiedad inmobiliaria";

  /* ======================================= */
  /* COMPARTIR PROPIEDAD                     */
  /* ======================================= */

  async function handleShare() {
    if (sharing) return;

    const url = new URL(
      `/propiedades/${encodeURIComponent(propertyId)}`,
      window.location.origin,
    ).href;

    try {
      setSharing(true);

      /* =================================== */
      /* COMPARTIR DE FORMA NATIVA            */
      /* =================================== */

      if (typeof navigator.share === "function") {
        await navigator.share({
          title: shareTitle,

          text: `Mirá esta propiedad: ${shareTitle}`,

          url,
        });

        trackShare();

        return;
      }

      /* =================================== */
      /* COPIAR ENLACE                       */
      /* =================================== */

      if (
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === "function"
      ) {
        await navigator.clipboard.writeText(url);

        trackShare();

        toast.success("Enlace de la propiedad copiado");

        return;
      }

      /* =================================== */
      /* ALTERNATIVA                        */
      /* =================================== */

      window.prompt("Copiá el enlace de la propiedad:", url);
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        return;
      }

      toast.error("No se pudo compartir la propiedad");
    } finally {
      setSharing(false);
    }
  }

  /* ======================================= */
  /* RENDER                                  */
  /* ======================================= */

  return (
    <button
      type="button"
      onClick={handleShare}
      disabled={sharing}
      aria-label="Compartir propiedad"
      title="Compartir propiedad"
      className={`
        inline-flex items-center justify-center
        gap-2 rounded-xl border border-slate-200
        bg-white px-4 py-2.5 text-sm font-semibold
        text-slate-600 transition-colors
        hover:bg-slate-50 hover:text-brand-primary
        disabled:cursor-not-allowed
        disabled:opacity-60
        ${className}
      `}
    >
      {sharing ? (
        <LoaderCircle size={18} className="animate-spin" />
      ) : (
        <Share2 size={18} />
      )}
      Compartir
    </button>
  );
}
