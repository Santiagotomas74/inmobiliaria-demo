"use client";

import { useState, useEffect, useCallback, useRef } from "react";

import {
  ChevronLeft,
  ChevronRight,
  X,
  Images,
  House,
  Maximize,
} from "lucide-react";

import { createPortal } from "react-dom";

type Props = {
  images: {
    url: string;
  }[];

  mainImage: string;

  title: string;
};

/* ========================================= */
/* GALERÍA                                   */
/* ========================================= */

export default function PropertyGallery({ images, mainImage, title }: Props) {
  const photos = Array.from(
    new Set([mainImage, ...images.map((image) => image.url)].filter(Boolean)),
  );

  const [activeIndex, setActiveIndex] = useState(0);

  const [open, setOpen] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);

  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const previousFocusRef = useRef<HTMLElement | null>(null);

  const total = photos.length;

  /* ========================================= */
  /* NAVEGACIÓN                                */
  /* ========================================= */

  const next = useCallback(() => {
    if (total <= 1) return;

    setActiveIndex((previous) => (previous + 1) % total);
  }, [total]);

  const previous = useCallback(() => {
    if (total <= 1) return;

    setActiveIndex((current) => (current - 1 + total) % total);
  }, [total]);

  function openGallery(index: number) {
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    setActiveIndex(index);

    setOpen(true);
  }

  /* ========================================= */
  /* TECLADO Y BLOQUEO DE SCROLL               */
  /* ========================================= */

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();

        next();
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();

        previous();
      }

      if (event.key === "Tab") {
        const elements = dialogRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], [tabindex="0"]',
        );

        if (!elements?.length) return;

        const first = elements[0];

        const last = elements[elements.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();

          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();

          first.focus();
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;

      window.removeEventListener("keydown", handleKeyDown);

      previousFocusRef.current?.focus();
    };
  }, [open, next, previous]);

  /* ========================================= */
  /* SIN IMÁGENES                              */
  /* ========================================= */

  if (total === 0) {
    return (
      <div className="flex aspect-video flex-col items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
        <House size={65} strokeWidth={1} />

        <p className="mt-4 text-sm">Fotografías próximamente</p>
      </div>
    );
  }

  /* ========================================= */
  /* RENDER                                    */
  /* ========================================= */

  return (
    <>
      {/* GALERÍA PRINCIPAL */}

      <div
        className={`relative grid overflow-hidden rounded-2xl bg-slate-100 ${
          total > 1 ? "lg:grid-cols-[1.5fr_1fr]" : ""
        }`}
      >
        {/* IMAGEN PRINCIPAL */}

        <div className="relative min-w-0">
          <button
            type="button"
            onClick={() => openGallery(activeIndex)}
            aria-label="Ampliar fotografía"
            className="group block h-[280px] w-full overflow-hidden sm:h-[420px] lg:h-[480px]"
          >
            {}

            <img
              src={photos[activeIndex]}
              alt={`${title} - fotografía ${activeIndex + 1}`}
              fetchPriority="high"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </button>

          {/* NAVEGACIÓN MOBILE */}

          {total > 1 && (
            <div className="lg:hidden">
              <button
                type="button"
                onClick={previous}
                aria-label="Fotografía anterior"
                className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm"
              >
                <ChevronLeft size={23} />
              </button>

              <button
                type="button"
                onClick={next}
                aria-label="Fotografía siguiente"
                className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm"
              >
                <ChevronRight size={23} />
              </button>
            </div>
          )}

          <span className="absolute bottom-4 left-4 rounded-lg bg-black/55 px-3 py-2 text-xs font-medium text-white lg:hidden">
            {activeIndex + 1} / {total}
          </span>
        </div>

        {/* FOTOGRAFÍAS SECUNDARIAS */}

        {total > 1 && (
          <div
            className={`hidden h-[480px] gap-1 border-l-4 border-white lg:grid ${
              total === 2 ? "grid-cols-1" : "grid-cols-2 grid-rows-2"
            }`}
          >
            {photos.slice(1, 5).map((photo, index) => (
              <button
                key={photo}
                type="button"
                onClick={() => openGallery(index + 1)}
                aria-label={`Ampliar fotografía ${index + 2}`}
                className={`group min-h-0 overflow-hidden ${
                  total === 3
                    ? "row-span-2"
                    : total === 4 && index === 2
                      ? "col-span-2"
                      : ""
                }`}
              >
                {}

                <img
                  src={photo}
                  alt={`${title} - fotografía ${index + 2}`}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </button>
            ))}
          </div>
        )}

        {/* ABRIR GALERÍA */}

        <button
          type="button"
          onClick={() => openGallery(activeIndex)}
          className="absolute bottom-4 right-4 flex items-center gap-2 rounded-lg bg-white px-4 py-3 text-xs font-semibold text-slate-800 shadow-lg transition-colors hover:bg-slate-100"
        >
          <Images size={17} />
          Ver {total} {total === 1 ? "foto" : "fotos"}
          <Maximize size={14} className="hidden sm:block" />
        </button>
      </div>

      {/* GALERÍA A PANTALLA COMPLETA */}

      {open &&
        createPortal(
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="Galería de fotografías"
            className="fixed inset-0 z-[9999] flex flex-col bg-black/95 text-white"
          >
            {/* ENCABEZADO */}

            <div className="flex shrink-0 items-center justify-between gap-4 px-4 py-4 sm:px-8">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{title}</p>

                <p className="mt-1 text-xs text-white/60">
                  {activeIndex + 1} de {total} fotografías
                </p>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Cerrar galería"
                className="rounded-full bg-white/10 p-3 hover:bg-white/20"
              >
                <X size={23} />
              </button>
            </div>

            {/* IMAGEN AMPLIADA */}

            <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-20">
              {}

              <img
                src={photos[activeIndex]}
                alt={`${title} - fotografía ${activeIndex + 1}`}
                className="max-h-full max-w-full object-contain"
              />

              {total > 1 && (
                <>
                  <button
                    type="button"
                    onClick={previous}
                    aria-label="Fotografía anterior"
                    className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-3 hover:bg-white/20 sm:left-6"
                  >
                    <ChevronLeft size={28} />
                  </button>

                  <button
                    type="button"
                    onClick={next}
                    aria-label="Fotografía siguiente"
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-3 hover:bg-white/20 sm:right-6"
                  >
                    <ChevronRight size={28} />
                  </button>
                </>
              )}
            </div>

            {/* MINIATURAS */}

            <div className="shrink-0 overflow-x-auto px-4 py-5">
              <div className="mx-auto flex w-max max-w-none gap-2">
                {photos.map((photo, index) => (
                  <button
                    key={photo}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    aria-label={`Ver fotografía ${index + 1}`}
                    aria-pressed={activeIndex === index}
                    className={`h-16 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-opacity sm:h-20 sm:w-28 ${
                      activeIndex === index
                        ? "border-white opacity-100"
                        : "border-transparent opacity-50 hover:opacity-100"
                    }`}
                  >
                    {}

                    <img
                      src={photo}
                      alt={`Fotografía ${index + 1}`}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>,

          document.body,
        )}
    </>
  );
}
