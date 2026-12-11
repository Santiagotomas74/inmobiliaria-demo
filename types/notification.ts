export const NOTIFICATION_TYPES = [
  "new_contact",
  "new_valuation",
  "agenda_reminder",
  "agenda_overdue",
  "system",
] as const;

export const NOTIFICATION_MODULES = [
  "contacts",
  "valuations",
  "agenda",
  "system",
] as const;

export const NOTIFICATION_PRIORITIES = ["low", "normal", "high"] as const;

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export type NotificationModule = (typeof NOTIFICATION_MODULES)[number];

export type NotificationPriority = (typeof NOTIFICATION_PRIORITIES)[number];

/* ========================================= */
/* DATOS DE NOTIFICACIÓN                     */
/* ========================================= */

export interface NotificationData {
  type: NotificationType;

  module: NotificationModule;

  title: string;

  message: string;

  entityId: string | null;

  href: string;

  priority: NotificationPriority;

  isRead: boolean;

  readAt: string | null;

  deduplicationKey: string;
}

/* ========================================= */
/* DOCUMENTO MONGODB                         */
/* ========================================= */

export interface NotificationDocument extends Omit<NotificationData, "readAt"> {
  readAt: Date | null;

  deletedAt: Date | null;

  createdAt: Date;

  updatedAt: Date;
}

/* ========================================= */
/* NOTIFICACIÓN FRONTEND                     */
/* ========================================= */

export interface Notification extends NotificationData {
  _id: string;

  createdAt: string;

  updatedAt: string;
}

/* ========================================= */
/* CREACIÓN                                  */
/* ========================================= */

export interface CreateNotificationInput {
  type: NotificationType;

  module: NotificationModule;

  title: string;

  message: string;

  entityId?: string | null;

  href: string;

  priority?: NotificationPriority;

  deduplicationKey: string;
}

/* ========================================= */
/* FILTROS                                   */
/* ========================================= */

export interface NotificationFilters {
  page?: number;

  limit?: number;

  isRead?: boolean;

  type?: NotificationType;

  module?: NotificationModule;
}

/* ========================================= */
/* ESTADÍSTICAS                              */
/* ========================================= */

export interface NotificationStats {
  total: number;

  unread: number;

  read: number;

  contacts: number;

  valuations: number;

  agenda: number;

  system: number;
}

/* ========================================= */
/* PAGINACIÓN                                */
/* ========================================= */

export interface NotificationPagination {
  page: number;

  limit: number;

  total: number;

  totalPages: number;

  hasNextPage: boolean;

  hasPreviousPage: boolean;
}

/* ========================================= */
/* RESPUESTAS                                */
/* ========================================= */

export interface NotificationsResponse {
  success: boolean;

  data: Notification[];

  stats: NotificationStats;

  pagination: NotificationPagination;

  message?: string;
}

export interface NotificationResponse {
  success: boolean;

  data?: Notification;

  message?: string;
}

export interface NotificationActionResponse {
  success: boolean;

  message?: string;

  modifiedCount?: number;
}
