"use client";

import { useState, useEffect, useRef, useCallback } from "react";

import { usePathname } from "next/navigation";

import { Bell } from "lucide-react";

import { useNotifications } from "./NotificationProvider";

import NotificationDropdown from "./NotificationDropdown";

/* ========================================= */
/* COMPONENTE                               */
/* ========================================= */

export default function NotificationBell() {
  const pathname = usePathname();

  const { unreadCount, loading, error, refreshNotifications } =
    useNotifications();

  const [openPath, setOpenPath] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  const buttonRef = useRef<HTMLButtonElement>(null);

  const open = openPath === pathname;

  /* ======================================= */
  /* CERRAR DROPDOWN                         */
  /* ======================================= */

  const handleClose = useCallback(() => {
    setOpenPath(null);

    buttonRef.current?.focus();
  }, []);

  /* ======================================= */
  /* ABRIR / CERRAR                          */
  /* ======================================= */

  function handleToggle() {
    if (open) {
      handleClose();

      return;
    }

    setOpenPath(pathname);

    void refreshNotifications();
  }

  /* ======================================= */
  /* CERRAR AL HACER CLICK AFUERA            */
  /* ======================================= */

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      const target = event.target;

      if (
        target instanceof Node &&
        containerRef.current &&
        !containerRef.current.contains(target)
      ) {
        setOpenPath(null);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [open]);

  /* ======================================= */
  /* CERRAR AL CAMBIAR DE RUTA               */
  /* ======================================= */

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setOpenPath((previous) => (previous === pathname ? previous : null));
    }, 0);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [pathname]);

  return (
    <div ref={containerRef} className="relative shrink-0">
      {/* =================================== */}
      {/* CAMPANA                             */}
      {/* =================================== */}

      <button
        ref={buttonRef}
        type="button"
        onClick={handleToggle}
        aria-expanded={open}
        aria-controls={open ? "admin-notification-dropdown" : undefined}
        aria-label={
          unreadCount > 0
            ? `Notificaciones, ${unreadCount} sin leer`
            : "Notificaciones"
        }
        title={
          unreadCount > 0
            ? `${unreadCount} notificaciones sin leer`
            : "Notificaciones"
        }
        className={`
          relative flex h-10 w-10
          items-center justify-center
          rounded-xl border
          transition-all duration-200
          ${
            open
              ? "border-blue-200 bg-blue-50 text-blue-600"
              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-blue-600"
          }
        `}
      >
        <Bell size={20} strokeWidth={1.8} />

        {/* CONTADOR */}

        {!loading && unreadCount > 0 && (
          <span
            className="
              absolute -right-1.5 -top-1.5
              flex h-[19px] min-w-[19px]
              items-center justify-center
              rounded-full border-2
              border-white bg-red-500
              px-1 text-[9px]
              font-bold leading-none
              text-white
            "
          >
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}

        {/* ERROR DE SINCRONIZACIÓN */}

        {error && unreadCount === 0 && (
          <span
            className="
              absolute right-0.5 top-0.5
              h-2 w-2 rounded-full
              border border-white
              bg-amber-500
            "
          />
        )}
      </button>

      {/* =================================== */}
      {/* DROPDOWN                            */}
      {/* =================================== */}

      {open && <NotificationDropdown onClose={handleClose} />}
    </div>
  );
}
