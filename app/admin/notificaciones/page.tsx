import type { Metadata } from "next";

import NotificationsView from "@/components/admin/notifications/NotificationsView";

/* ========================================= */
/* METADATA                                  */
/* ========================================= */

export const metadata: Metadata = {
  title: "Notificaciones",

  description: "Centro de notificaciones del panel administrador",
};

/* ========================================= */
/* PÁGINA                                    */
/* ========================================= */

export default function NotificationsPage() {
  return <NotificationsView />;
}
