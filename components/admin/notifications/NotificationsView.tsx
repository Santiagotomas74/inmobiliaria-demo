"use client";

import { useState, useEffect, useCallback, useRef } from "react";

import {
  Bell,
  BellOff,
  Mail,
  MailCheck,
  MessageSquare,
  ClipboardList,
  CalendarClock,
  RefreshCw,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  LoaderCircle,
  Filter,
  RotateCcw,
  Settings,
} from "lucide-react";

import { getNotifications } from "@/services/notificationService";

import type {
  Notification,
  NotificationModule,
  NotificationStats,
  NotificationPagination,
} from "@/types/notification";

import { useNotifications } from "./NotificationProvider";

import NotificationItem from "./NotificationItem";

/* ========================================= */
/* CONFIGURACIÓN                             */
/* ========================================= */

const PAGE_SIZE = 12;

type ReadFilter = "all" | "unread" | "read";

type ModuleFilter = NotificationModule | "";

const INITIAL_STATS: NotificationStats = {
  total: 0,
  unread: 0,
  read: 0,
  contacts: 0,
  valuations: 0,
  agenda: 0,
  system: 0,
};

const INITIAL_PAGINATION: NotificationPagination = {
  page: 1,
  limit: PAGE_SIZE,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
};

/* ========================================= */
/* ESTILOS                                   */
/* ========================================= */

const selectClass = `
  w-full rounded-xl border border-slate-200
  bg-white px-3 py-2.5 text-sm text-slate-700
  outline-none transition-colors
  focus:border-blue-500 focus:ring-2
  focus:ring-blue-100
`;

/* ========================================= */
/* SKELETON                                  */
/* ========================================= */

function NotificationsSkeleton() {
  return (
    <div className="divide-y divide-slate-100">
      {Array.from({ length: 5 }).map((_, index) => (
        <div key={index} className="flex animate-pulse gap-4 p-5">
          <div className="h-12 w-12 shrink-0 rounded-xl bg-slate-100" />

          <div className="flex-1 space-y-3">
            <div className="h-4 w-1/3 rounded bg-slate-200" />

            <div className="h-3 w-3/4 rounded bg-slate-100" />

            <div className="h-3 w-1/4 rounded bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ========================================= */
/* COMPONENTE PRINCIPAL                      */
/* ========================================= */

export default function NotificationsView() {
  const {
    notifications: recentNotifications,
    busy,
    now,
    refreshNotifications,
    markAsRead,
    markAsUnread,
    markAllAsRead,
    removeNotification,
    openNotification,
  } = useNotifications();

  /* ======================================= */
  /* ESTADOS                                 */
  /* ======================================= */

  const [notifications, setNotifications] = useState<Notification[]>([]);

  const [stats, setStats] = useState<NotificationStats>(INITIAL_STATS);

  const [pagination, setPagination] =
    useState<NotificationPagination>(INITIAL_PAGINATION);

  const [page, setPage] = useState(1);

  const [readFilter, setReadFilter] = useState<ReadFilter>("all");

  const [moduleFilter, setModuleFilter] = useState<ModuleFilter>("");

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);

  const initializedRef = useRef(false);

  /* ======================================= */
  /* OBTENER NOTIFICACIONES                  */
  /* ======================================= */

  useEffect(() => {
    const controller = new AbortController();

    const timeout = window.setTimeout(async () => {
      if (initializedRef.current) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      try {
        const response = await getNotifications(
          {
            page,

            limit: PAGE_SIZE,

            isRead: readFilter === "all" ? undefined : readFilter === "read",

            module: moduleFilter || undefined,
          },
          controller.signal,
        );

        if (controller.signal.aborted) return;

        /* Corregir página después de eliminar */

        const lastPage = Math.max(1, response.pagination.totalPages);

        if (page > lastPage) {
          setPage(lastPage);
          return;
        }

        setNotifications(response.data);

        setStats(response.stats);

        setPagination(response.pagination);

        initializedRef.current = true;
      } catch (error) {
        if (controller.signal.aborted) return;

        setError(
          error instanceof Error
            ? error.message
            : "No se pudieron cargar las notificaciones",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);

          setRefreshing(false);
        }
      }
    }, 0);

    return () => {
      window.clearTimeout(timeout);

      controller.abort();
    };
  }, [page, readFilter, moduleFilter, refreshKey, recentNotifications]);

  /* ======================================= */
  /* ACTUALIZAR                              */
  /* ======================================= */

  const reloadPage = useCallback(() => {
    setRefreshKey((previous) => previous + 1);
  }, []);

  async function handleRefresh() {
    await refreshNotifications();

    reloadPage();
  }

  /* ======================================= */
  /* CAMBIAR FILTROS                         */
  /* ======================================= */

  function handleReadFilter(value: ReadFilter) {
    setPage(1);

    setReadFilter(value);
  }

  function handleModuleFilter(value: ModuleFilter) {
    setPage(1);

    setModuleFilter(value);
  }

  function handleResetFilters() {
    setReadFilter("all");

    setModuleFilter("");

    setPage(1);
  }

  /* ======================================= */
  /* ABRIR NOTIFICACIÓN                      */
  /* ======================================= */

  async function handleOpen(notification: Notification) {
    await openNotification(notification);

    reloadPage();
  }

  /* ======================================= */
  /* CAMBIAR ESTADO DE LECTURA               */
  /* ======================================= */

  async function handleToggleRead(notification: Notification) {
    const success = notification.isRead
      ? await markAsUnread(notification._id)
      : await markAsRead(notification._id);

    if (success) {
      reloadPage();
    }
  }

  /* ======================================= */
  /* MARCAR TODAS COMO LEÍDAS                */
  /* ======================================= */

  async function handleMarkAllAsRead() {
    const success = await markAllAsRead();

    if (success) {
      reloadPage();
    }
  }

  /* ======================================= */
  /* ELIMINAR NOTIFICACIÓN                   */
  /* ======================================= */

  async function handleDelete(notification: Notification) {
    const confirmed = window.confirm(
      "¿Querés eliminar esta notificación? Esta acción no eliminará el registro relacionado.",
    );

    if (!confirmed) return;

    const success = await removeNotification(notification._id);

    if (success) {
      reloadPage();
    }
  }

  /* ======================================= */
  /* ESTADÍSTICAS                            */
  /* ======================================= */

  const cards = [
    {
      label: "Total de notificaciones",
      value: stats.total,
      icon: Bell,
      color: "text-slate-600",
      background: "bg-slate-100",
      onClick: handleResetFilters,
    },
    {
      label: "Sin leer",
      value: stats.unread,
      icon: Mail,
      color: "text-blue-600",
      background: "bg-blue-50",
      onClick: () => {
        setModuleFilter("");
        handleReadFilter("unread");
      },
    },
    {
      label: "Leídas",
      value: stats.read,
      icon: MailCheck,
      color: "text-emerald-600",
      background: "bg-emerald-50",
      onClick: () => {
        setModuleFilter("");
        handleReadFilter("read");
      },
    },
    {
      label: "Consultas",
      value: stats.contacts,
      icon: MessageSquare,
      color: "text-blue-600",
      background: "bg-blue-50",
      onClick: () => {
        setReadFilter("all");
        handleModuleFilter("contacts");
      },
    },
    {
      label: "Tasaciones",
      value: stats.valuations,
      icon: ClipboardList,
      color: "text-violet-600",
      background: "bg-violet-50",
      onClick: () => {
        setReadFilter("all");
        handleModuleFilter("valuations");
      },
    },
    {
      label: "Agenda",
      value: stats.agenda,
      icon: CalendarClock,
      color: "text-amber-600",
      background: "bg-amber-50",
      onClick: () => {
        setReadFilter("all");
        handleModuleFilter("agenda");
      },
    },
  ];

  const hasFilters = readFilter !== "all" || moduleFilter !== "";

  const isBusy = busy || loading || refreshing;

  const firstResult =
    pagination.total === 0 ? 0 : (pagination.page - 1) * PAGE_SIZE + 1;

  const lastResult = Math.min(pagination.page * PAGE_SIZE, pagination.total);

  /* ======================================= */
  /* RENDER                                  */
  /* ======================================= */

  return (
    <div className="space-y-6">
      {/* =================================== */}
      {/* ENCABEZADO                          */}
      {/* =================================== */}

      <div
        className="
          flex flex-col justify-between gap-4
          lg:flex-row lg:items-center
        "
      >
        <div className="flex items-center gap-4">
          <div
            className="
              flex h-12 w-12 shrink-0
              items-center justify-center
              rounded-xl bg-blue-600 text-white
            "
          >
            <Bell size={24} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Notificaciones
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Administrá las novedades y recordatorios de tu inmobiliaria.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isBusy}
            onClick={() => void handleRefresh()}
            className="
              flex items-center gap-2 rounded-xl
              border border-slate-200 bg-white
              px-4 py-2.5 text-sm font-medium
              text-slate-600 hover:bg-slate-50
              disabled:opacity-50
            "
          >
            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
            Actualizar
          </button>

          <button
            type="button"
            disabled={isBusy || stats.unread === 0}
            onClick={() => void handleMarkAllAsRead()}
            className="
              flex items-center gap-2 rounded-xl
              bg-blue-600 px-4 py-2.5
              text-sm font-semibold text-white
              hover:bg-blue-700
              disabled:opacity-50
            "
          >
            {busy ? (
              <LoaderCircle size={17} className="animate-spin" />
            ) : (
              <CheckCheck size={17} />
            )}
            Marcar todas como leídas
          </button>
        </div>
      </div>

      {/* =================================== */}
      {/* ESTADÍSTICAS                        */}
      {/* =================================== */}

      <div
        className="
          grid grid-cols-2 gap-3
          md:grid-cols-3 xl:grid-cols-6
        "
      >
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <button
              key={card.label}
              type="button"
              onClick={card.onClick}
              className="
                rounded-2xl border border-slate-200
                bg-white p-4 text-left
                transition-all hover:border-blue-200
                hover:shadow-sm
              "
            >
              <div
                className="
                  flex items-start justify-between
                  gap-2
                "
              >
                <span className="text-xs font-medium text-slate-500">
                  {card.label}
                </span>

                <div
                  className={`
                    flex h-9 w-9 shrink-0
                    items-center justify-center
                    rounded-lg
                    ${card.background}
                    ${card.color}
                  `}
                >
                  <Icon size={18} />
                </div>
              </div>

              {loading ? (
                <div className="mt-3 h-8 w-12 animate-pulse rounded bg-slate-100" />
              ) : (
                <p className="mt-3 text-2xl font-bold text-slate-900">
                  {card.value}
                </p>
              )}
            </button>
          );
        })}
      </div>

      {/* =================================== */}
      {/* FILTROS                             */}
      {/* =================================== */}

      <section
        className="
          rounded-2xl border border-slate-200
          bg-white p-4 sm:p-5
        "
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Filter size={17} className="text-slate-500" />

            <h2 className="text-sm font-semibold text-slate-800">Filtros</h2>
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="
                flex items-center gap-1.5
                text-xs font-medium text-blue-600
                hover:text-blue-700
              "
            >
              <RotateCcw size={14} />
              Limpiar filtros
            </button>
          )}
        </div>

        <div
          className="
            grid grid-cols-1 gap-4
            sm:grid-cols-2
          "
        >
          <div>
            <label
              htmlFor="notification-read-filter"
              className="mb-1.5 block text-xs font-medium text-slate-600"
            >
              Estado de lectura
            </label>

            <select
              id="notification-read-filter"
              value={readFilter}
              onChange={(event) =>
                handleReadFilter(event.target.value as ReadFilter)
              }
              className={selectClass}
            >
              <option value="all">Todas</option>

              <option value="unread">Sin leer</option>

              <option value="read">Leídas</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="notification-module-filter"
              className="mb-1.5 block text-xs font-medium text-slate-600"
            >
              Módulo
            </label>

            <select
              id="notification-module-filter"
              value={moduleFilter}
              onChange={(event) =>
                handleModuleFilter(event.target.value as ModuleFilter)
              }
              className={selectClass}
            >
              <option value="">Todos los módulos</option>

              <option value="contacts">Consultas</option>

              <option value="valuations">Tasaciones</option>

              <option value="agenda">Agenda</option>

              <option value="system">Sistema</option>
            </select>
          </div>
        </div>
      </section>

      {/* =================================== */}
      {/* LISTADO                             */}
      {/* =================================== */}

      <section
        className="
          overflow-hidden rounded-2xl
          border border-slate-200 bg-white
        "
      >
        <div
          className="
            flex items-center justify-between
            gap-3 border-b border-slate-100
            px-5 py-4
          "
        >
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Historial de notificaciones
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              {pagination.total} resultados encontrados
            </p>
          </div>

          {refreshing && (
            <LoaderCircle size={19} className="animate-spin text-blue-600" />
          )}
        </div>

        {/* ERROR */}

        {error && (
          <div
            role="alert"
            className="
              m-4 flex items-start gap-3
              rounded-xl border border-red-100
              bg-red-50 p-4 text-sm text-red-700
            "
          >
            <AlertCircle size={19} className="shrink-0" />

            <div className="flex-1">
              <p className="font-semibold">Error de sincronización</p>

              <p className="mt-1 text-xs">{error}</p>
            </div>

            <button
              type="button"
              onClick={reloadPage}
              className="text-xs font-semibold underline"
            >
              Reintentar
            </button>
          </div>
        )}

        {/* CONTENIDO */}

        {loading ? (
          <NotificationsSkeleton />
        ) : notifications.length === 0 ? (
          <div
            className="
              flex min-h-[320px] flex-col
              items-center justify-center
              px-6 py-12 text-center
            "
          >
            <div
              className="
                flex h-16 w-16 items-center
                justify-center rounded-full
                bg-slate-100 text-slate-400
              "
            >
              <BellOff size={28} />
            </div>

            <h3 className="mt-4 font-semibold text-slate-800">
              {error
                ? "No se pudieron cargar las notificaciones"
                : hasFilters
                  ? "No se encontraron resultados"
                  : "Todavía no hay notificaciones"}
            </h3>

            <p className="mt-2 max-w-sm text-sm text-slate-500">
              {error
                ? "Intentá actualizar nuevamente."
                : hasFilters
                  ? "Probá modificando los filtros seleccionados."
                  : "Las nuevas consultas, tasaciones y recordatorios aparecerán aquí."}
            </p>

            {hasFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="
                  mt-4 rounded-lg border
                  border-slate-200 px-4 py-2
                  text-sm font-medium text-slate-600
                  hover:bg-slate-50
                "
              >
                Limpiar filtros
              </button>
            )}
          </div>
        ) : (
          <div>
            {notifications.map((notification) => (
              <NotificationItem
                key={notification._id}
                notification={notification}
                now={now}
                disabled={isBusy}
                onOpen={handleOpen}
                onToggleRead={handleToggleRead}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}

        {/* ================================= */}
        {/* PAGINACIÓN                        */}
        {/* ================================= */}

        <div
          className="
            flex flex-col items-center
            justify-between gap-3
            border-t border-slate-100
            px-5 py-4 sm:flex-row
          "
        >
          <p className="text-xs text-slate-500">
            Mostrando {firstResult} - {lastResult} de {pagination.total}{" "}
            notificaciones
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isBusy || !pagination.hasPreviousPage}
              onClick={() => setPage((previous) => Math.max(1, previous - 1))}
              className="
                flex h-9 w-9 items-center
                justify-center rounded-lg
                border border-slate-200
                text-slate-600 hover:bg-slate-50
                disabled:opacity-40
              "
              aria-label="Página anterior"
            >
              <ChevronLeft size={18} />
            </button>

            <span className="px-2 text-xs font-medium text-slate-600">
              Página {pagination.page} de {Math.max(1, pagination.totalPages)}
            </span>

            <button
              type="button"
              disabled={isBusy || !pagination.hasNextPage}
              onClick={() => setPage((previous) => previous + 1)}
              className="
                flex h-9 w-9 items-center
                justify-center rounded-lg
                border border-slate-200
                text-slate-600 hover:bg-slate-50
                disabled:opacity-40
              "
              aria-label="Página siguiente"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </section>

      {/* =================================== */}
      {/* INFORMACIÓN DEL SISTEMA             */}
      {/* =================================== */}

      <div
        className="
          flex flex-col justify-between gap-3
          rounded-xl border border-slate-200
          bg-white p-4 sm:flex-row
          sm:items-center
        "
      >
        <div className="flex items-center gap-3">
          <div
            className="
              flex h-9 w-9 shrink-0 items-center
              justify-center rounded-lg
              bg-slate-100 text-slate-500
            "
          >
            <Settings size={18} />
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-700">
              Sistema de notificaciones
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Actualización automática mientras utilizás el panel administrador.
            </p>
          </div>
        </div>

        <div
          className="
            flex items-center gap-2
            text-xs text-slate-500
          "
        >
          <span
            className={`
              h-2 w-2 rounded-full
              ${
                error
                  ? "bg-red-500"
                  : loading || refreshing
                    ? "bg-amber-500"
                    : "bg-emerald-500"
              }
            `}
          />

          {error
            ? "Error de sincronización"
            : loading || refreshing
              ? "Sincronizando..."
              : "Sincronizado"}
        </div>
      </div>
    </div>
  );
}
