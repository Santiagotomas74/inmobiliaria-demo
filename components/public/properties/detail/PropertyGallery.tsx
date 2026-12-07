"use client";

import {
  useState,
  useEffect,
  useCallback,
  useRef,
  type TouchEvent,
} from "react";

import {
  ChevronLeft,
  ChevronRight,
  X,
  Images,
  House,
  Maximize,
  ImageOff,
  RefreshCw,
  LoaderCircle,
} from "lucide-react";

import { createPortal } from "react-dom";

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

type Props = {
  images: {
    url: string;
  }[];

  mainImage: string;

  title: string;
};

type GalleryImageProps = {
  src: string;
  alt: string;
  contain?: boolean;
  priority?: boolean;
  thumbnail?: boolean;
};

/* ========================================= */
/* NORMALIZAR FOTOGRAFÍAS                    */
/* ========================================= */

function normalizePhotos(images: Props["images"], mainImage: string): string[] {
  const urls = [mainImage, ...(images ?? []).map((image) => image?.url)];

  return Array.from(
    new Set(
      urls
        .filter(
          (url): url is string =>
            typeof url === "string" && url.trim().length > 0,
        )
        .map((url) => url.trim())
        .filter((url) => {
          try {
            const parsed = new URL(url);

            return parsed.protocol === "https:" || parsed.protocol === "http:";
          } catch {
            return false;
          }
        }),
    ),
  );
}

/* ========================================= */
/* COMPONENTE DE IMAGEN                      */
/* ========================================= */

function GalleryImage({
  src,
  alt,
  contain = false,
  priority = false,
  thumbnail = false,
}: GalleryImageProps) {
  const [loaded, setLoaded] = useState(false);

  const [failed, setFailed] = useState(false);

  const [attempt, setAttempt] = useState(0);

  function retry() {
    setLoaded(false);

    setFailed(false);

    setAttempt((previous) => previous + 1);
  }

  return (
    <div
      className={`relative h-full w-full overflow-hidden ${
        contain ? "bg-black" : "bg-slate-100"
      }`}
    >
      {/* INDICADOR DE CARGA */}

      {!loaded && !failed && (
        <div className="absolute inset-0 flex items-center justify-center">
          <LoaderCircle
            size={thumbnail ? 18 : 30}
            className={`animate-spin ${
              contain ? "text-white/50" : "text-slate-400"
            }`}
          />
        </div>
      )}

      {/* IMAGEN */}

      {!failed && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={`${src}-${attempt}`}
          src={src}
          alt={alt}
          draggable={false}
          loading={thumbnail ? "lazy" : "eager"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          onLoad={() => {
            setLoaded(true);
            setFailed(false);
          }}
          onError={() => {
            setLoaded(false);
            setFailed(true);
          }}
          className={`
            h-full w-full transition-opacity duration-300
            ${contain ? "object-contain" : "object-cover"}
            ${loaded ? "opacity-100" : "opacity-0"}
          `}
        />
      )}

      {/* ERROR DE CARGA */}

      {failed && (
        <div
          className={`absolute inset-0 flex flex-col items-center justify-center gap-3 p-3 text-center ${
            contain ? "text-white/60" : "text-slate-400"
          }`}
        >
          <ImageOff size={thumbnail ? 20 : 40} strokeWidth={1.5} />

          {!thumbnail && (
            <>
              <p className="text-xs sm:text-sm">
                No se pudo cargar la fotografía
              </p>

              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();

                  retry();
                }}
                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium ${
                  contain
                    ? "bg-white/10 text-white hover:bg-white/20"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                <RefreshCw size={14} />
                Reintentar
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

/* ========================================= */
/* COMPONENTE PRINCIPAL                      */
/* ========================================= */

export default function PropertyGallery({ images, mainImage, title }: Props) {
  const photos = normalizePhotos(images, mainImage);

  const total = photos.length;

  const [activeIndex, setActiveIndex] = useState(0);

  const [open, setOpen] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);

  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const previousFocusRef = useRef<HTMLElement | null>(null);

  const touchStartRef = useRef<{
    x: number;
    y: number;
  } | null>(null);

  /* ======================================= */
  /* IMAGEN SELECCIONADA                     */
  /* ======================================= */

  const currentIndex =
    total > 0 ? Math.min(Math.max(activeIndex, 0), total - 1) : 0;

  const activePhoto = photos[currentIndex];

  /* ======================================= */
  /* IMÁGENES SECUNDARIAS                    */
  /* ======================================= */

  const secondaryPhotos = photos
    .map((photo, index) => ({
      photo,
      index,
    }))
    .filter((item) => item.index !== currentIndex)
    .slice(0, 4);

  /* ======================================= */
  /* NAVEGACIÓN                              */
  /* ======================================= */

  const next = useCallback(() => {
    if (total <= 1) return;

    setActiveIndex((previous) => {
      const safeIndex = Math.min(Math.max(previous, 0), total - 1);

      return (safeIndex + 1) % total;
    });
  }, [total]);

  const previous = useCallback(() => {
    if (total <= 1) return;

    setActiveIndex((current) => {
      const safeIndex = Math.min(Math.max(current, 0), total - 1);

      return (safeIndex - 1 + total) % total;
    });
  }, [total]);

  /* ======================================= */
  /* SELECCIONAR FOTOGRAFÍA                  */
  /* ======================================= */

  function selectPhoto(index: number) {
    if (index < 0 || index >= total) return;

    setActiveIndex(index);
  }

  /* ======================================= */
  /* ABRIR GALERÍA                           */
  /* ======================================= */

  function openGallery(index: number) {
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    selectPhoto(index);

    setOpen(true);
  }

  /* ======================================= */
  /* CERRAR GALERÍA                          */
  /* ======================================= */

  function closeGallery() {
    setOpen(false);
  }

  /* ======================================= */
  /* NAVEGACIÓN TÁCTIL                       */
  /* ======================================= */

  function handleTouchStart(event: TouchEvent<HTMLDivElement>) {
    touchStartRef.current = {
      x: event.touches[0].clientX,
      y: event.touches[0].clientY,
    };
  }

  function handleTouchEnd(event: TouchEvent<HTMLDivElement>) {
    if (!touchStartRef.current) return;

    const touch = event.changedTouches[0];

    const differenceX = touchStartRef.current.x - touch.clientX;

    const differenceY = touchStartRef.current.y - touch.clientY;

    touchStartRef.current = null;

    if (
      Math.abs(differenceX) < 50 ||
      Math.abs(differenceX) <= Math.abs(differenceY)
    ) {
      return;
    }

    if (differenceX > 0) {
      next();
    } else {
      previous();
    }
  }

  /* ======================================= */
  /* TECLADO Y BLOQUEO DE SCROLL             */
  /* ======================================= */

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();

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

  /* ======================================= */
  /* SIN FOTOGRAFÍAS                         */
  /* ======================================= */

  if (total === 0) {
    return (
      <div className="flex aspect-video flex-col items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
        <House size={65} strokeWidth={1} />

        <p className="mt-4 text-sm">Fotografías próximamente</p>
      </div>
    );
  }

  /* ======================================= */
  /* DISTRIBUCIÓN DE IMÁGENES SECUNDARIAS    */
  /* ======================================= */

  const secondaryGridClass =
    secondaryPhotos.length === 1
      ? "grid-cols-1 grid-rows-1"
      : secondaryPhotos.length === 2
        ? "grid-cols-1 grid-rows-2"
        : "grid-cols-2 grid-rows-2";

  /* ======================================= */
  /* RENDERIZADO                             */
  /* ======================================= */

  return (
    <>
      {/* =================================== */}
      {/* GALERÍA PRINCIPAL                   */}
      {/* =================================== */}

      <div
        className={`relative isolate grid overflow-hidden rounded-2xl bg-slate-100 ${
          total > 1 ? "lg:grid-cols-[1.5fr_minmax(0,1fr)]" : "grid-cols-1"
        }`}
      >
        {/* ================================= */}
        {/* IMAGEN PRINCIPAL                  */}
        {/* ================================= */}

        <div
          className="relative min-w-0 touch-pan-y"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={() => {
            touchStartRef.current = null;
          }}
        >
          <div className="relative h-[280px] w-full overflow-hidden sm:h-[420px] lg:h-[480px]">
            <GalleryImage
              key={activePhoto}
              src={activePhoto}
              alt={`${title} - fotografía ${currentIndex + 1}`}
              priority
            />

            {/* AMPLIAR IMAGEN */}

            <button
              type="button"
              onClick={() => openGallery(currentIndex)}
              aria-label="Ampliar fotografía principal"
              className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm transition-colors hover:bg-black/60"
            >
              <Maximize size={19} />
            </button>
          </div>

          {/* FLECHAS DE NAVEGACIÓN */}

          {total > 1 && (
            <>
              <button
                type="button"
                onClick={previous}
                aria-label="Fotografía anterior"
                className="absolute left-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm transition-colors hover:bg-black/60 sm:h-12 sm:w-12"
              >
                <ChevronLeft size={25} />
              </button>

              <button
                type="button"
                onClick={next}
                aria-label="Fotografía siguiente"
                className="absolute right-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm transition-colors hover:bg-black/60 sm:h-12 sm:w-12"
              >
                <ChevronRight size={25} />
              </button>
            </>
          )}

          {/* CONTADOR */}

          <span className="pointer-events-none absolute bottom-4 left-4 rounded-lg bg-black/55 px-3 py-2 text-xs font-medium text-white backdrop-blur-sm">
            {currentIndex + 1} / {total}
          </span>
        </div>

        {/* ================================= */}
        {/* FOTOGRAFÍAS SECUNDARIAS           */}
        {/* ================================= */}

        {secondaryPhotos.length > 0 && (
          <div
            className={`hidden h-[480px] min-h-0 min-w-0 gap-1 border-l-4 border-white lg:grid ${secondaryGridClass}`}
          >
            {secondaryPhotos.map((item, position) => (
              <div
                key={item.photo}
                className={`group relative min-h-0 min-w-0 overflow-hidden ${
                  secondaryPhotos.length === 3 && position === 2
                    ? "col-span-2"
                    : ""
                }`}
              >
                <GalleryImage
                  src={item.photo}
                  alt={`${title} - fotografía ${item.index + 1}`}
                />

                {/* SELECCIONAR IMAGEN */}

                <button
                  type="button"
                  onClick={() => selectPhoto(item.index)}
                  aria-label={`Seleccionar fotografía ${item.index + 1}`}
                  className="absolute inset-0 z-10 transition-colors hover:bg-black/15 focus-visible:outline-2 focus-visible:outline-white"
                >
                  <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
                    <Maximize size={16} />
                  </span>
                </button>
              </div>
            ))}
          </div>
        )}

        {/* ================================= */}
        {/* ABRIR GALERÍA COMPLETA            */}
        {/* ================================= */}

        <button
          type="button"
          onClick={() => openGallery(currentIndex)}
          className="absolute bottom-4 right-4 z-20 flex items-center gap-2 rounded-lg bg-white px-4 py-3 text-xs font-semibold text-slate-800 shadow-lg transition-colors hover:bg-slate-100"
        >
          <Images size={17} />
          Ver {total} {total === 1 ? "foto" : "fotos"}
          <Maximize size={14} className="hidden sm:block" />
        </button>
      </div>

      {/* =================================== */}
      {/* MINIATURAS MOBILE                   */}
      {/* =================================== */}

      {total > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-2 lg:hidden">
          {photos.map((photo, index) => (
            <button
              key={photo}
              type="button"
              onClick={() => selectPhoto(index)}
              aria-label={`Seleccionar fotografía ${index + 1}`}
              aria-pressed={currentIndex === index}
              className={`h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition-all sm:h-20 sm:w-28 ${
                currentIndex === index
                  ? "border-brand-secondary opacity-100"
                  : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <GalleryImage
                src={photo}
                alt={`Fotografía ${index + 1}`}
                thumbnail
              />
            </button>
          ))}
        </div>
      )}

      {/* =================================== */}
      {/* GALERÍA A PANTALLA COMPLETA         */}
      {/* =================================== */}

      {open &&
        createPortal(
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="Galería de fotografías"
            className="fixed inset-0 z-[10000] flex h-dvh flex-col bg-black/95 text-white"
          >
            {/* ENCABEZADO */}

            <div className="flex shrink-0 items-center justify-between gap-4 px-4 py-4 sm:px-8">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold sm:text-base">
                  {title}
                </p>

                <p className="mt-1 text-xs text-white/60">
                  {currentIndex + 1} de {total} fotografías
                </p>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeGallery}
                aria-label="Cerrar galería"
                className="shrink-0 rounded-full bg-white/10 p-3 transition-colors hover:bg-white/20"
              >
                <X size={23} />
              </button>
            </div>

            {/* IMAGEN AMPLIADA */}

            <div
              className="relative flex min-h-0 flex-1 touch-pan-y items-center justify-center px-3 sm:px-20"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              onTouchCancel={() => {
                touchStartRef.current = null;
              }}
            >
              <div className="h-full min-h-0 w-full">
                <GalleryImage
                  key={activePhoto}
                  src={activePhoto}
                  alt={`${title} - fotografía ${currentIndex + 1}`}
                  contain
                  priority
                />
              </div>

              {total > 1 && (
                <>
                  <button
                    type="button"
                    onClick={previous}
                    aria-label="Fotografía anterior"
                    className="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/50 p-3 transition-colors hover:bg-white/20 sm:left-6"
                  >
                    <ChevronLeft size={28} />
                  </button>

                  <button
                    type="button"
                    onClick={next}
                    aria-label="Fotografía siguiente"
                    className="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/50 p-3 transition-colors hover:bg-white/20 sm:right-6"
                  >
                    <ChevronRight size={28} />
                  </button>
                </>
              )}
            </div>

            {/* MINIATURAS */}

            {total > 1 && (
              <div className="shrink-0 overflow-x-auto px-4 py-5">
                <div className="mx-auto flex w-max gap-2">
                  {photos.map((photo, index) => (
                    <button
                      key={photo}
                      type="button"
                      onClick={() => selectPhoto(index)}
                      aria-label={`Ver fotografía ${index + 1}`}
                      aria-pressed={currentIndex === index}
                      className={`h-16 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-opacity sm:h-20 sm:w-28 ${
                        currentIndex === index
                          ? "border-white opacity-100"
                          : "border-transparent opacity-50 hover:opacity-100"
                      }`}
                    >
                      <GalleryImage
                        src={photo}
                        alt={`Fotografía ${index + 1}`}
                        thumbnail
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>,

          document.body,
        )}
    </>
  );
}
