"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  useMemo,
  type ReactNode,
} from "react";

import { useRouter } from "next/navigation";

import { toast } from "sonner";
import { getNotificationHref } from "@/lib/notifications/getNotificationHref";

import {
  getNotifications,
  markNotificationAsRead,
  markNotificationAsUnread,
  markAllNotificationsAsRead,
  deleteNotification,
} from "@/services/notificationService";

import type { Notification, NotificationStats } from "@/types/notification";

/* ========================================= */
/* CONFIGURACIÓN                             */
/* ========================================= */

const POLLING_INTERVAL = 30000;

const NOTIFICATIONS_LIMIT = 20;

const INITIAL_STATS: NotificationStats = {
  total: 0,
  unread: 0,
  read: 0,
  contacts: 0,
  valuations: 0,
  agenda: 0,
  system: 0,
};

/* ========================================= */
/* CONTEXTO                                  */
/* ========================================= */

type NotificationContextValue = {
  notifications: Notification[];

  stats: NotificationStats;

  unreadCount: number;

  loading: boolean;

  refreshing: boolean;

  busy: boolean;

  error: string;

  now: number;

  refreshNotifications: () => Promise<void>;

  markAsRead: (id: string) => Promise<boolean>;

  markAsUnread: (id: string) => Promise<boolean>;

  markAllAsRead: () => Promise<boolean>;

  removeNotification: (id: string) => Promise<boolean>;

  openNotification: (notification: Notification) => Promise<void>;
};

const NotificationContext = createContext<NotificationContextValue | null>(
  null,
);

type Props = {
  children: ReactNode;
};

/* ========================================= */
/* PROVIDER                                  */
/* ========================================= */

export default function NotificationProvider({ children }: Props) {
  const router = useRouter();

  /* ======================================= */
  /* ESTADOS                                 */
  /* ======================================= */

  const [notifications, setNotifications] = useState<Notification[]>([]);

  const [stats, setStats] = useState<NotificationStats>(INITIAL_STATS);

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);

  const [busy, setBusy] = useState(false);

  const [error, setError] = useState("");

  const [now, setNow] = useState(0);

  /* ======================================= */
  /* REFERENCIAS                             */
  /* ======================================= */

  const initializedRef = useRef(false);

  const mountedRef = useRef(false);

  const busyRef = useRef(false);

  const seenIdsRef = useRef<Set<string>>(new Set());

  const requestRef = useRef<AbortController | null>(null);
  const openNotificationRef = useRef<
    ((notification: Notification) => Promise<void>) | null
  >(null);

  /* ======================================= */
  /* OBTENER NOTIFICACIONES                  */
  /* ======================================= */

  const refreshNotifications = useCallback(async () => {
    if (!mountedRef.current || requestRef.current || busyRef.current) {
      return;
    }

    const controller = new AbortController();

    requestRef.current = controller;

    if (initializedRef.current) {
      setRefreshing(true);
    }

    try {
      const response = await getNotifications(
        {
          page: 1,
          limit: NOTIFICATIONS_LIMIT,
        },
        controller.signal,
      );

      if (controller.signal.aborted || !mountedRef.current) {
        return;
      }

      const received = response.data;

      /* ================================= */
      /* DETECTAR NUEVAS NOTIFICACIONES    */
      /* ================================= */

      const newNotifications = initializedRef.current
        ? received.filter(
            (notification) =>
              !notification.isRead && !seenIdsRef.current.has(notification._id),
          )
        : [];

      /* ================================= */
      /* ACTUALIZAR REFERENCIAS            */
      /* ================================= */

      received.forEach((notification) => {
        seenIdsRef.current.add(notification._id);
      });

      initializedRef.current = true;

      /* ================================= */
      /* ACTUALIZAR ESTADOS                */
      /* ================================= */

      setNotifications(received);

      setStats(response.stats);

      setError("");

      setNow(Date.now());

      /* ================================= */
      /* MOSTRAR ALERTAS EMERGENTES        */
      /* ================================= */

      if (newNotifications.length > 3) {
        toast.info(`${newNotifications.length} nuevas notificaciones`, {
          description: "Revisá la campana de notificaciones.",
          duration: 6000,
        });
      } else {
        [...newNotifications].reverse().forEach((notification) => {
          toast.info(notification.title, {
            id: notification._id,

            description: notification.message,

            duration: 7000,

            action: {
              label: "Ver",

              onClick: () => {
                void openNotificationRef.current?.(notification);
              },
            },
          });
        });
      }
    } catch (error) {
      if (controller.signal.aborted || !mountedRef.current) {
        return;
      }

      setError(
        error instanceof Error
          ? error.message
          : "No se pudieron obtener las notificaciones",
      );
    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null;
      }

      if (!controller.signal.aborted && mountedRef.current) {
        setLoading(false);

        setRefreshing(false);
      }
    }
  }, []);

  /* ======================================= */
  /* POLLING AUTOMÁTICO                      */
  /* ======================================= */

  useEffect(() => {
    mountedRef.current = true;

    const initialTimeout = window.setTimeout(() => {
      void refreshNotifications();
    }, 0);

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void refreshNotifications();
      }
    }, POLLING_INTERVAL);

    function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        void refreshNotifications();
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      mountedRef.current = false;

      window.clearTimeout(initialTimeout);

      window.clearInterval(interval);

      document.removeEventListener("visibilitychange", handleVisibilityChange);

      requestRef.current?.abort();

      requestRef.current = null;
    };
  }, [refreshNotifications]);

  /* ======================================= */
  /* EJECUTAR OPERACIONES                    */
  /* ======================================= */

  const runMutation = useCallback(
    async (operation: () => Promise<unknown>): Promise<boolean> => {
      if (busyRef.current) {
        return false;
      }

      busyRef.current = true;

      setBusy(true);

      /* Cancelar una lectura anterior */

      requestRef.current?.abort();

      requestRef.current = null;

      setRefreshing(false);

      let success = false;

      try {
        await operation();

        success = true;
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "No se pudo completar la operación",
        );
      } finally {
        busyRef.current = false;

        if (mountedRef.current) {
          setBusy(false);

          await refreshNotifications();
        }
      }

      return success;
    },
    [refreshNotifications],
  );

  /* ======================================= */
  /* MARCAR COMO LEÍDA                       */
  /* ======================================= */

  const markAsRead = useCallback(
    (id: string) => runMutation(() => markNotificationAsRead(id)),
    [runMutation],
  );

  /* ======================================= */
  /* MARCAR COMO NO LEÍDA                    */
  /* ======================================= */

  const markAsUnread = useCallback(
    (id: string) => runMutation(() => markNotificationAsUnread(id)),
    [runMutation],
  );

  /* ======================================= */
  /* MARCAR TODAS COMO LEÍDAS                */
  /* ======================================= */

  const markAllAsRead = useCallback(async () => {
    const success = await runMutation(() => markAllNotificationsAsRead());

    if (success) {
      toast.success("Todas las notificaciones fueron marcadas como leídas");
    }

    return success;
  }, [runMutation]);

  /* ======================================= */
  /* ELIMINAR NOTIFICACIÓN                   */
  /* ======================================= */

  const removeNotification = useCallback(
    async (id: string) => {
      const success = await runMutation(() => deleteNotification(id));

      if (success) {
        toast.success("Notificación eliminada");
      }

      return success;
    },
    [runMutation],
  );

  /* ======================================= */
  /* ABRIR NOTIFICACIÓN                      */
  /* ======================================= */

  const openNotification = useCallback(
    async (notification: Notification) => {
      if (!notification.isRead) {
        const success = await markAsRead(notification._id);

        if (!success) return;
      }

      const href = getNotificationHref(notification);

      toast.dismiss(notification._id);

      router.push(href);
    },
    [markAsRead, router],
  );

  /* ======================================= */
  /* REFERENCIA DE NAVEGACIÓN                */
  /* ======================================= */

  useEffect(() => {
    openNotificationRef.current = openNotification;

    return () => {
      openNotificationRef.current = null;
    };
  }, [openNotification]);

  /* ======================================= */
  /* VALOR DEL CONTEXTO                      */
  /* ======================================= */

  const value = useMemo<NotificationContextValue>(
    () => ({
      notifications,

      stats,

      unreadCount: stats.unread,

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
    }),
    [
      notifications,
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
    ],
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

/* ========================================= */
/* HOOK PERSONALIZADO                        */
/* ========================================= */

export function useNotifications() {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error(
      "useNotifications debe utilizarse dentro de NotificationProvider",
    );
  }

  return context;
}
