"use client";

import { useEffect, useRef, useState } from "react";

import {
  FileText,
  Download,
  Eye,
  Share2,
  ChevronDown,
  LoaderCircle,
} from "lucide-react";

import { toast } from "sonner";

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

type Props = {
  propertyId: string;

  propertyTitle: string;

  className?: string;
};

/* ========================================= */
/* COMPONENTE                                */
/* ========================================= */

export default function PropertyPdfButton({
  propertyId,

  propertyTitle,

  className = "",
}: Props) {
  const [open, setOpen] = useState(false);

  const [loading, setLoading] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  const triggerRef = useRef<HTMLButtonElement>(null);

  const busyRef = useRef(false);

  const pdfUrl =
    `/api/public/properties/` + `${encodeURIComponent(propertyId)}/pdf`;

  /* ========================================= */
  /* CERRAR MENÚ                               */
  /* ========================================= */

  useEffect(() => {
    if (!open) {
      return;
    }

    function handleOutsideClick(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);

        triggerRef.current?.focus();
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);

      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  /* ========================================= */
  /* OBTENER ARCHIVO                           */
  /* ========================================= */

  async function getPdfFile(): Promise<File> {
    const response = await fetch(pdfUrl, {
      cache: "no-store",
    });

    if (!response.ok) {
      const result = await response.json().catch(() => null);

      throw new Error(result?.message || "No se pudo generar el PDF.");
    }

    const contentType = response.headers.get("content-type") || "";

    if (!contentType.includes("application/pdf")) {
      throw new Error("El servidor no devolvió un PDF válido.");
    }

    const blob = await response.blob();

    const disposition = response.headers.get("content-disposition") || "";

    const filenameMatch = disposition.match(/filename="([^"]+)"/i);

    const filename =
      filenameMatch?.[1] || `propiedad-${propertyId.slice(-8)}.pdf`;

    return new File([blob], filename, {
      type: "application/pdf",
    });
  }

  /* ========================================= */
  /* DESCARGAR ARCHIVO                         */
  /* ========================================= */

  function downloadFile(file: File) {
    const url = URL.createObjectURL(file);

    const link = document.createElement("a");

    link.href = url;

    link.download = file.name;

    document.body.appendChild(link);

    link.click();

    link.remove();

    window.setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  async function handleDownload() {
    if (busyRef.current) {
      return;
    }

    busyRef.current = true;

    setOpen(false);

    setLoading(true);

    const toastId = toast.loading("Generando ficha inmobiliaria...");

    try {
      const file = await getPdfFile();

      downloadFile(file);

      toast.success("Ficha PDF generada correctamente.", {
        id: toastId,
      });
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "No se pudo descargar la ficha.",
        {
          id: toastId,
        },
      );
    } finally {
      busyRef.current = false;

      setLoading(false);
    }
  }

  /* ========================================= */
  /* COMPARTIR                                 */
  /* ========================================= */

  async function handleShare() {
    setOpen(false);

    const url = new URL(
      `${pdfUrl}?inline=true`,
      window.location.origin,
    ).toString();

    try {
      if (navigator.share) {
        await navigator.share({
          title: propertyTitle,

          text: "Ficha inmobiliaria de la propiedad",

          url,
        });

        return;
      }

      if (!navigator.clipboard) {
        throw new Error("El navegador no admite esta función.");
      }

      await navigator.clipboard.writeText(url);

      toast.success("Enlace de la ficha copiado.");
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        return;
      }

      toast.error("No se pudo compartir la ficha.");
    }
  }

  /* ========================================= */
  /* RENDER                                    */
  /* ========================================= */

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {/* BOTÓN PRINCIPAL */}

      <button
        ref={triggerRef}
        type="button"
        disabled={loading}
        aria-expanded={open}
        onClick={() => setOpen((previous) => !previous)}
        className="
          inline-flex items-center justify-center
          gap-2 rounded-xl border border-slate-200
          bg-white px-4 py-3 text-sm font-semibold
          text-slate-700 transition-all
          hover:border-brand-primary
          hover:text-brand-primary
          disabled:cursor-wait disabled:opacity-60
        "
      >
        {loading ? (
          <LoaderCircle className="h-5 w-5 animate-spin" />
        ) : (
          <FileText className="h-5 w-5" />
        )}

        <span>{loading ? "Generando..." : "Ficha PDF"}</span>

        {!loading && (
          <ChevronDown
            className={`
              h-4 w-4 transition-transform
              ${open ? "rotate-180" : ""}
            `}
          />
        )}
      </button>

      {/* MENÚ */}

      {open && (
        <div
          className="
            absolute right-0 top-full z-40 mt-2
            w-64 overflow-hidden rounded-xl
            border border-slate-200 bg-white
            p-1.5 shadow-xl
          "
        >
          <button
            type="button"
            onClick={handleDownload}
            className="
              flex w-full items-center gap-3
              rounded-lg px-3 py-3 text-left
              transition-colors hover:bg-slate-50
            "
          >
            <Download className="h-5 w-5 shrink-0 text-brand-primary" />

            <div>
              <p className="text-sm font-semibold text-slate-800">
                Descargar PDF
              </p>

              <p className="mt-0.5 text-xs text-slate-500">
                Guardar ficha en el dispositivo
              </p>
            </div>
          </button>

          <a
            href={`${pdfUrl}?inline=true`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="
              flex w-full items-center gap-3
              rounded-lg px-3 py-3 text-left
              transition-colors hover:bg-slate-50
            "
          >
            <Eye className="h-5 w-5 shrink-0 text-brand-primary" />

            <div>
              <p className="text-sm font-semibold text-slate-800">
                Visualizar e imprimir
              </p>

              <p className="mt-0.5 text-xs text-slate-500">
                Abrir documento en otra pestaña
              </p>
            </div>
          </a>

          <button
            type="button"
            onClick={handleShare}
            className="
              flex w-full items-center gap-3
              rounded-lg px-3 py-3 text-left
              transition-colors hover:bg-slate-50
            "
          >
            <Share2 className="h-5 w-5 shrink-0 text-brand-primary" />

            <div>
              <p className="text-sm font-semibold text-slate-800">
                Compartir ficha
              </p>

              <p className="mt-0.5 text-xs text-slate-500">
                Enviar enlace del documento
              </p>
            </div>
          </button>
        </div>
      )}
    </div>
  );
}
