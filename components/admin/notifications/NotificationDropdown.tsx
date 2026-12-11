"use client";

import { useEffect, useRef, useState } from "react";

import {
  Bell,
  BellOff,
  CheckCheck,
  RefreshCw,
  X,
  AlertCircle,
  LoaderCircle,
  ArrowRight,
} from "lucide-react";

import { useNotifications } from "./NotificationProvider";
import Link from "next/link";

import NotificationItem from "./NotificationItem";

import { getNotifications } from "@/services/notificationService";

import type { Notification } from "@/types/notification";

/* ========================================= */
/* PROPS                                     */
/* ========================================= */

type Props = {
  onClose: () => void;
};

type Filter = "all" | "unread";

/* ========================================= */
/* SKELETON                                  */
/* ========================================= */

function NotificationSkeleton() {
  return (
    <div className="divide-y divide-slate-100">
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="
              flex animate-pulse gap-3 p-4
            "
        >
          <div
            className="
                h-10 w-10 shrink-0
                rounded-xl bg-slate-100
              "
          />

          <div className="flex-1 space-y-2">
            <div className="h-3 w-3/4 rounded bg-slate-200" />

            <div className="h-2.5 w-full rounded bg-slate-100" />

            <div className="h-2.5 w-2/3 rounded bg-slate-100" />

            <div className="h-2 w-1/4 rounded bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ========================================= */
/* COMPONENTE                               */
/* ========================================= */

export default function NotificationDropdown({ onClose }: Props) {
  const {
    notifications,
    unreadCount,
    stats,
    loading,
    refreshing,
    busy,
    error,
    now,
    refreshNotifications,
    markAsRead,
    markAsUnread,
    markAllAsRead,
    removeNotification,
    openNotification,
  } = useNotifications();

  const [filter, setFilter] = useState<Filter>("all");

  const [unreadNotifications, setUnreadNotifications] = useState<
    Notification[]
  >([]);

  const [unreadLoading, setUnreadLoading] = useState(false);

  const [unreadError, setUnreadError] = useState("");

  const panelRef = useRef<HTMLDivElement>(null);

  /* ======================================= */
  /* OBTENER NOTIFICACIONES SIN LEER        */
  /* ======================================= */

  useEffect(() => {
    if (filter !== "unread") return;

    const controller = new AbortController();

    const timeout = window.setTimeout(async () => {
      setUnreadLoading(true);

      setUnreadError("");

      try {
        const response = await getNotifications(
          {
            isRead: false,
            page: 1,
            limit: 20,
          },
          controller.signal,
        );

        if (!controller.signal.aborted) {
          setUnreadNotifications(response.data);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setUnreadError(
            error instanceof Error
              ? error.message
              : "No se pudieron obtener las notificaciones",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setUnreadLoading(false);
        }
      }
    }, 0);

    return () => {
      window.clearTimeout(timeout);

      controller.abort();
    };
  }, [filter, notifications]);

  /* ======================================= */
  /* CERRAR CON ESCAPE                       */
  /* ======================================= */

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  /* ======================================= */
  /* NOTIFICACIONES VISIBLES                 */
  /* ======================================= */

  const visibleNotifications =
    filter === "unread" ? unreadNotifications : notifications;

  const isLoading = loading || (filter === "unread" && unreadLoading);

  const currentError = filter === "unread" ? unreadError || error : error;

  const total = filter === "unread" ? unreadCount : stats.total;

  /* ======================================= */
  /* ABRIR NOTIFICACIÓN                      */
  /* ======================================= */

  async function handleOpen(notification: Notification) {
    onClose();

    await openNotification(notification);
  }

  /* ======================================= */
  /* CAMBIAR ESTADO DE LECTURA               */
  /* ======================================= */

  async function handleToggleRead(notification: Notification) {
    if (notification.isRead) {
      await markAsUnread(notification._id);
    } else {
      await markAsRead(notification._id);
    }
  }

  /* ======================================= */
  /* ELIMINAR                                */
  /* ======================================= */

  async function handleDelete(notification: Notification) {
    const confirmed = window.confirm("¿Querés eliminar esta notificación?");

    if (!confirmed) return;

    await removeNotification(notification._id);
  }

  return (
    <div
      ref={panelRef}
      id="admin-notification-dropdown"
      role="region"
      aria-label="Notificaciones"
      className="
        fixed left-3 right-3 top-[72px]
        z-[100] flex max-h-[calc(100dvh-88px)]
        flex-col overflow-hidden
        rounded-2xl border border-slate-200
        bg-white shadow-xl
        sm:absolute sm:left-auto sm:right-0
        sm:top-[calc(100%+12px)]
        sm:w-[390px]
      "
    >
      {/* =================================== */}
      {/* ENCABEZADO                          */}
      {/* =================================== */}

      <div
        className="
          flex shrink-0 items-start
          justify-between gap-3 p-4
        "
      >
        <div className="flex items-center gap-3">
          <div
            className="
              flex h-10 w-10 shrink-0
              items-center justify-center
              rounded-xl bg-blue-50
              text-blue-600
            "
          >
            <Bell size={20} />
          </div>

          <div>
            <h3 className="text-base font-bold text-slate-900">
              Notificaciones
            </h3>

            <p className="mt-0.5 text-xs text-slate-500">
              {unreadCount === 0 ? "Estás al día" : `${unreadCount} sin leer`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={refreshing || loading || busy}
            onClick={() => void refreshNotifications()}
            title="Actualizar notificaciones"
            aria-label="Actualizar notificaciones"
            className="
              rounded-lg p-2 text-slate-400
              hover:bg-slate-100
              hover:text-slate-700
              disabled:opacity-50
            "
          >
            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar notificaciones"
            className="
              rounded-lg p-2 text-slate-400
              hover:bg-slate-100
              hover:text-slate-700
            "
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* =================================== */}
      {/* FILTROS Y ACCIONES                  */}
      {/* =================================== */}

      <div
        className="
          flex shrink-0 items-center
          justify-between gap-2
          border-b border-slate-100
          px-4 pb-3
        "
      >
        <div
          className="
            flex items-center gap-1
            rounded-lg bg-slate-100 p-1
          "
        >
          <button
            type="button"
            onClick={() => setFilter("all")}
            aria-pressed={filter === "all"}
            className={`
              rounded-md px-3 py-1.5
              text-xs font-medium
              transition-colors
              ${
                filter === "all"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }
            `}
          >
            Todas
          </button>

          <button
            type="button"
            onClick={() => setFilter("unread")}
            aria-pressed={filter === "unread"}
            className={`
              flex items-center gap-1.5
              rounded-md px-3 py-1.5
              text-xs font-medium
              transition-colors
              ${
                filter === "unread"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }
            `}
          >
            Sin leer
            {unreadCount > 0 && (
              <span
                className="
                  rounded-full bg-blue-100
                  px-1.5 py-0.5 text-[10px]
                  text-blue-700
                "
              >
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>
        </div>

        <button
          type="button"
          disabled={busy || loading || unreadCount === 0}
          onClick={() => void markAllAsRead()}
          className="
            flex items-center gap-1.5
            text-[11px] font-semibold
            text-blue-600 hover:text-blue-700
            disabled:opacity-40
          "
        >
          {busy ? (
            <LoaderCircle size={15} className="animate-spin" />
          ) : (
            <CheckCheck size={16} />
          )}
          Leer todas
        </button>
      </div>

      {/* =================================== */}
      {/* ERROR                               */}
      {/* =================================== */}

      {currentError && (
        <div
          className="
            flex items-start gap-2
            border-b border-red-100
            bg-red-50 p-3
            text-xs text-red-700
          "
        >
          <AlertCircle size={16} className="shrink-0" />

          <span>{currentError}</span>
        </div>
      )}

      {/* =================================== */}
      {/* LISTADO                             */}
      {/* =================================== */}

      <div
        className="
          min-h-0 max-h-[420px]
          flex-1 overflow-y-auto
          overscroll-contain
        "
      >
        {isLoading ? (
          <NotificationSkeleton />
        ) : visibleNotifications.length === 0 ? (
          <div
            className="
              flex flex-col items-center
              justify-center px-6 py-12
              text-center
            "
          >
            <div
              className="
                flex h-16 w-16
                items-center justify-center
                rounded-full bg-slate-100
                text-slate-400
              "
            >
              <BellOff size={28} />
            </div>

            <h4 className="mt-4 text-sm font-semibold text-slate-800">
              {currentError
                ? "No se pudieron cargar"
                : filter === "unread"
                  ? "Estás al día"
                  : "No hay notificaciones"}
            </h4>

            <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
              {currentError
                ? "Intentá actualizar nuevamente."
                : filter === "unread"
                  ? "No tenés notificaciones pendientes de lectura."
                  : "Las nuevas consultas y tasaciones aparecerán aquí."}
            </p>
          </div>
        ) : (
          visibleNotifications.map((notification) => (
            <NotificationItem
              key={notification._id}
              notification={notification}
              now={now}
              disabled={busy}
              onOpen={handleOpen}
              onToggleRead={handleToggleRead}
              onDelete={handleDelete}
            />
          ))
        )}
      </div>

      {/* =================================== */}
      {/* FOOTER                              */}
      {/* =================================== */}

      <div
        className="
    shrink-0 border-t border-slate-100
    bg-slate-50/60 px-4 py-3
  "
      >
        <div className="text-center">
          <p className="text-xs font-medium text-slate-600">
            Mostrando {visibleNotifications.length} de {total}
          </p>

          <div
            className="
        mt-1 flex items-center
        justify-center gap-1.5
        text-[10px] text-slate-400
      "
          >
            <span
              className={`
          h-1.5 w-1.5 rounded-full
          ${currentError ? "bg-red-500" : "bg-emerald-500"}
        `}
            />

            {currentError
              ? "Error de sincronización"
              : "Actualización automática cada 30 segundos"}
          </div>
        </div>

        <Link
          href="/admin/notificaciones"
          onClick={onClose}
          className="
      mt-3 flex w-full items-center
      justify-center gap-2 rounded-xl
      border border-blue-100 bg-blue-50
      px-4 py-2.5 text-xs font-semibold
      text-blue-700 transition-colors
      hover:bg-blue-100
    "
        >
          Ver todas las notificaciones
          <ArrowRight size={15} />
        </Link>
      </div>
    </div>
  );
}
