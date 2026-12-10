"use client";

import { Check, Mail, Trash2, ChevronRight } from "lucide-react";

import type { Notification } from "@/types/notification";

import {
  getNotificationConfig,
  formatNotificationTime,
  NOTIFICATION_MODULE_LABELS,
} from "./notificationUtils";

/* ========================================= */
/* PROPS                                     */
/* ========================================= */

type Props = {
  notification: Notification;

  now: number;

  disabled?: boolean;

  onOpen: (notification: Notification) => void;

  onToggleRead: (notification: Notification) => void;

  onDelete?: (notification: Notification) => void;
};

/* ========================================= */
/* COMPONENTE                               */
/* ========================================= */

export default function NotificationItem({
  notification,
  now,
  disabled = false,
  onOpen,
  onToggleRead,
  onDelete,
}: Props) {
  const config = getNotificationConfig(notification.type);

  const Icon = config.icon;

  const unread = !notification.isRead;

  return (
    <article
      className={`
        group relative border-b border-slate-100
        transition-colors last:border-b-0
        ${
          unread
            ? "bg-blue-50/50 hover:bg-blue-50"
            : "bg-white hover:bg-slate-50"
        }
      `}
    >
      {/* =================================== */}
      {/* CONTENIDO PRINCIPAL                 */}
      {/* =================================== */}

      <button
        type="button"
        disabled={disabled}
        onClick={() => onOpen(notification)}
        className="
          flex w-full items-start gap-3
          px-4 pb-2 pt-4 text-left
          disabled:opacity-60
        "
      >
        {/* ICONO */}

        <div
          className={`
            flex h-10 w-10 shrink-0
            items-center justify-center
            rounded-xl
            ${config.background}
            ${config.color}
          `}
        >
          <Icon size={20} />
        </div>

        {/* INFORMACIÓN */}

        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-2">
            <h4
              className={`
                text-sm leading-5
                ${
                  unread
                    ? "font-semibold text-slate-900"
                    : "font-medium text-slate-700"
                }
              `}
            >
              {notification.title}
            </h4>

            {unread && (
              <span
                aria-label="Sin leer"
                className="
                  mt-1.5 h-2 w-2 shrink-0
                  rounded-full bg-blue-600
                "
              />
            )}
          </div>

          <p
            className="
              mt-1 line-clamp-3 break-words
              text-xs leading-relaxed
              text-slate-500
            "
          >
            {notification.message}
          </p>

          <div
            className="
              mt-2 flex flex-wrap
              items-center gap-1.5
              text-[10px] text-slate-400
            "
          >
            <span>
              {now
                ? formatNotificationTime(notification.createdAt, now)
                : "Notificación"}
            </span>

            <span>·</span>

            <span>{NOTIFICATION_MODULE_LABELS[notification.module]}</span>

            {notification.priority === "high" && (
              <span
                className="
                  rounded bg-red-50 px-1.5
                  py-0.5 font-medium text-red-600
                "
              >
                Prioridad alta
              </span>
            )}
          </div>
        </div>

        <ChevronRight
          size={15}
          className="
            mt-1 shrink-0 text-slate-300
            group-hover:text-blue-500
          "
        />
      </button>

      {/* =================================== */}
      {/* ACCIONES                            */}
      {/* =================================== */}

      <div
        className="
          flex items-center justify-end
          gap-1 px-4 pb-2
        "
      >
        <button
          type="button"
          disabled={disabled}
          onClick={() => onToggleRead(notification)}
          title={unread ? "Marcar como leída" : "Marcar como no leída"}
          aria-label={unread ? "Marcar como leída" : "Marcar como no leída"}
          className="
            rounded-md p-1.5 text-slate-400
            transition-colors
            hover:bg-blue-100 hover:text-blue-600
            disabled:opacity-50
          "
        >
          {unread ? <Check size={15} /> : <Mail size={15} />}
        </button>

        {onDelete && (
          <button
            type="button"
            disabled={disabled}
            onClick={() => onDelete(notification)}
            title="Eliminar notificación"
            aria-label="Eliminar notificación"
            className="
              rounded-md p-1.5 text-slate-400
              transition-colors
              hover:bg-red-50 hover:text-red-600
              disabled:opacity-50
            "
          >
            <Trash2 size={15} />
          </button>
        )}
      </div>
    </article>
  );
}
