"use client";

import type { MouseEvent } from "react";

import { Heart } from "lucide-react";

import { toast } from "sonner";

import { useFavorites } from "@/context/FavoritesContext";

import { usePropertyAnalytics } from "@/hooks/usePropertyAnalytics";

import type { AnalyticsSource } from "@/types/analytics";

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

type Props = {
  propertyId: string;

  variant?: "icon" | "button";

  size?: "sm" | "md" | "lg";

  className?: string;

  source?: AnalyticsSource;
};

/* ========================================= */
/* TAMAÑOS                                   */
/* ========================================= */

const BUTTON_SIZES = {
  sm: "h-8 w-8",

  md: "h-10 w-10",

  lg: "h-12 w-12",
};

const ICON_SIZES = {
  sm: 16,

  md: 20,

  lg: 24,
};

const FULL_BUTTON_SIZES = {
  sm: "px-3 py-2 text-xs",

  md: "px-4 py-2.5 text-sm",

  lg: "px-5 py-3 text-base",
};

/* ========================================= */
/* COMPONENTE                                */
/* ========================================= */

export default function FavoriteButton({
  propertyId,

  variant = "icon",

  size = "md",

  className = "",

  source = "other",
}: Props) {
  const { isFavorite, toggleFavorite } = useFavorites();

  const { trackFavorite } = usePropertyAnalytics({
    propertyId,
    source,
  });

  const favorite = isFavorite(propertyId);

  /* ======================================= */
  /* AGREGAR O ELIMINAR FAVORITO              */
  /* ======================================= */

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();

    event.stopPropagation();

    if (!propertyId) {
      return;
    }

    try {
      toggleFavorite(propertyId);

      if (favorite) {
        toast.success("Propiedad eliminada de favoritos");
      } else {
        // Registrar solamente cuando se agrega.
        trackFavorite();

        toast.success("Propiedad agregada a favoritos");
      }
    } catch {
      toast.error("No se pudieron actualizar tus favoritos");
    }
  }

  /* ======================================= */
  /* ETIQUETAS                               */
  /* ======================================= */

  const label = favorite ? "Eliminar de favoritos" : "Agregar a favoritos";

  /* ======================================= */
  /* VARIANTE BOTÓN                          */
  /* ======================================= */

  if (variant === "button") {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label={label}
        aria-pressed={favorite}
        title={label}
        className={`
          inline-flex items-center justify-center
          gap-2 rounded-xl border font-semibold
          transition-all
          ${FULL_BUTTON_SIZES[size]}
          ${
            favorite
              ? "border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
              : "border-slate-200 bg-white text-slate-600 hover:border-rose-200 hover:text-rose-600"
          }
          ${className}
        `}
      >
        <Heart
          size={ICON_SIZES[size]}
          fill={favorite ? "currentColor" : "none"}
          strokeWidth={1.8}
        />

        <span>{favorite ? "Guardada" : "Guardar"}</span>
      </button>
    );
  }

  /* ======================================= */
  /* VARIANTE ICONO                          */
  /* ======================================= */

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={label}
      aria-pressed={favorite}
      title={label}
      className={`
        flex shrink-0 items-center justify-center
        rounded-full bg-white shadow-sm
        transition-all hover:scale-105
        ${BUTTON_SIZES[size]}
        ${favorite ? "text-rose-600" : "text-slate-600 hover:text-rose-600"}
        ${className}
      `}
    >
      <Heart
        size={ICON_SIZES[size]}
        fill={favorite ? "currentColor" : "none"}
        strokeWidth={1.8}
      />
    </button>
  );
}
