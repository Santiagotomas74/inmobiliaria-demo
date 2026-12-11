import type { Notification } from "@/types/notification";

export function getNotificationHref(notification: Notification): string {
  const { module, entityId, href } = notification;

  if (module === "contacts" && entityId) {
    return `/admin/consultas?id=${encodeURIComponent(entityId)}`;
  }

  if (module === "valuations" && entityId) {
    return `/admin/tasaciones?id=${encodeURIComponent(entityId)}`;
  }

  if (module === "agenda") {
    if (href.startsWith("/admin/agenda?")) {
      return href;
    }

    if (entityId) {
      return `/admin/agenda?event=${encodeURIComponent(entityId)}`;
    }

    return "/admin/agenda";
  }

  if (/^\/admin(?:\/[a-zA-Z0-9_-]+)*(?:\?[^#\s]*)?$/.test(href)) {
    return href;
  }

  return "/admin/notificaciones";
}
