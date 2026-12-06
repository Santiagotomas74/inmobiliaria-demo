"use client";

import Link from "next/link";

import { Heart } from "lucide-react";

import { usePathname } from "next/navigation";

import { useFavorites } from "@/context/FavoritesContext";

/* ========================================= */
/* COMPONENTE                                */
/* ========================================= */

export default function FavoritesCounter({
  className = "",
}: {
  className?: string;
}) {
  const pathname = usePathname();

  const { favoritesCount } = useFavorites();

  const active = pathname === "/favoritos";

  return (
    <Link
      href="/favoritos"
      aria-label={`Mis favoritos: ${favoritesCount} propiedades`}
      title="Mis favoritos"
      className={`
        relative inline-flex h-11 w-11
        shrink-0 items-center justify-center
        rounded-xl transition-colors
        ${
          active
            ? "bg-rose-50 text-rose-600"
            : "text-slate-600 hover:bg-slate-100 hover:text-rose-600"
        }
        ${className}
      `}
    >
      <Heart
        className={`
          h-6 w-6
          ${active ? "fill-current" : ""}
        `}
      />

      {favoritesCount > 0 && (
        <span
          className="
            absolute -right-1 -top-1
            flex h-5 min-w-5 items-center
            justify-center rounded-full
            bg-rose-600 px-1 text-[10px]
            font-bold text-white
            ring-2 ring-white
          "
        >
          {favoritesCount > 99 ? "99+" : favoritesCount}
        </span>
      )}
    </Link>
  );
}
