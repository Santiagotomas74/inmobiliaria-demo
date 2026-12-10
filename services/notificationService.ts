import type {
  Notification,
  NotificationFilters,
  NotificationsResponse,
  NotificationResponse,
  NotificationActionResponse,
} from "@/types/notification";

const API_URL = "/api/notifications";

/* ========================================= */
/* PROCESAR RESPUESTAS                       */
/* ========================================= */

async function handleResponse<
  T extends {
    success: boolean;
    message?: string;
  },
>(response: Response): Promise<T> {
  const data = (await response.json().catch(() => null)) as T | null;

  if (!response.ok || !data?.success) {
    throw new Error(data?.message || "No se pudo completar la operación");
  }

  return data;
}

/* ========================================= */
/* OBTENER NOTIFICACIONES                    */
/* ========================================= */

export async function getNotifications(
  filters: NotificationFilters = {},
  signal?: AbortSignal,
): Promise<NotificationsResponse> {
  const params = new URLSearchParams();

  if (filters.page !== undefined) {
    params.set("page", String(filters.page));
  }

  if (filters.limit !== undefined) {
    params.set("limit", String(filters.limit));
  }

  if (filters.isRead !== undefined) {
    params.set("isRead", String(filters.isRead));
  }

  if (filters.type) {
    params.set("type", filters.type);
  }

  if (filters.module) {
    params.set("module", filters.module);
  }

  const query = params.toString();

  const response = await fetch(query ? `${API_URL}?${query}` : API_URL, {
    method: "GET",

    cache: "no-store",

    signal,
  });

  return handleResponse<NotificationsResponse>(response);
}

/* ========================================= */
/* ACTUALIZAR ESTADO DE LECTURA              */
/* ========================================= */

export async function updateNotificationReadStatus(
  id: string,
  isRead: boolean,
): Promise<Notification> {
  const response = await fetch(`${API_URL}/${encodeURIComponent(id)}`, {
    method: "PATCH",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify({
      isRead,
    }),
  });

  const result = await handleResponse<NotificationResponse>(response);

  if (!result.data) {
    throw new Error("No se recibió la notificación actualizada");
  }

  return result.data;
}

/* ========================================= */
/* MARCAR COMO LEÍDA                         */
/* ========================================= */

export function markNotificationAsRead(id: string): Promise<Notification> {
  return updateNotificationReadStatus(id, true);
}

/* ========================================= */
/* MARCAR COMO NO LEÍDA                      */
/* ========================================= */

export function markNotificationAsUnread(id: string): Promise<Notification> {
  return updateNotificationReadStatus(id, false);
}

/* ========================================= */
/* MARCAR TODAS COMO LEÍDAS                  */
/* ========================================= */

export async function markAllNotificationsAsRead(): Promise<NotificationActionResponse> {
  const response = await fetch(`${API_URL}/read-all`, {
    method: "PATCH",
  });

  return handleResponse<NotificationActionResponse>(response);
}

/* ========================================= */
/* ELIMINAR NOTIFICACIÓN                     */
/* ========================================= */

export async function deleteNotification(id: string): Promise<void> {
  const response = await fetch(`${API_URL}/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });

  await handleResponse<NotificationActionResponse>(response);
}
