"use client";

import { Suspense, useState, type ReactNode } from "react";

import { Toaster } from "sonner";

import AdminSidebar from "@/components/admin/layout/AdminSidebar";

import AdminHeader from "@/components/admin/layout/AdminHeader";

import NotificationProvider from "@/components/admin/notifications/NotificationProvider";

/* ========================================= */
/* PROPS                                     */
/* ========================================= */

type Props = {
  children: ReactNode;
};

/* ========================================= */
/* FALLBACK DEL SIDEBAR                      */
/* ========================================= */

function SidebarFallback({ collapsed }: { collapsed: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`
        hidden h-dvh shrink-0
        bg-[#111c2e] lg:block
        ${collapsed ? "w-20" : "w-64"}
      `}
    />
  );
}

/* ========================================= */
/* FALLBACK DEL HEADER                       */
/* ========================================= */

function HeaderFallback() {
  return (
    <div
      aria-hidden="true"
      className="
        h-16 shrink-0 animate-pulse
        border-b border-slate-200
        bg-white
      "
    />
  );
}

/* ========================================= */
/* FALLBACK DEL CONTENIDO                    */
/* ========================================= */

function ContentFallback() {
  return (
    <div
      role="status"
      className="
        flex min-h-[400px] flex-col
        items-center justify-center gap-4
      "
    >
      <div
        className="
          h-9 w-9 animate-spin
          rounded-full border-4
          border-slate-200
          border-t-blue-600
        "
      />

      <p className="text-sm font-medium text-slate-500">
        Cargando contenido...
      </p>
    </div>
  );
}

/* ========================================= */
/* LAYOUT ADMINISTRATIVO CLIENTE             */
/* ========================================= */

export default function AdminLayoutClient({ children }: Props) {
  const [collapsed, setCollapsed] = useState(false);

  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <NotificationProvider>
      <div
        className="
          flex h-dvh w-full overflow-hidden
          bg-[#f5f7fa] text-slate-900
        "
      >
        {/* ================================= */}
        {/* SIDEBAR                           */}
        {/* ================================= */}

        <Suspense fallback={<SidebarFallback collapsed={collapsed} />}>
          <AdminSidebar
            collapsed={collapsed}
            mobileOpen={mobileOpen}
            onToggleCollapse={() => setCollapsed((previous) => !previous)}
            onCloseMobile={() => setMobileOpen(false)}
          />
        </Suspense>

        {/* ================================= */}
        {/* CONTENIDO PRINCIPAL               */}
        {/* ================================= */}

        <div
          className="
            flex min-w-0 flex-1
            flex-col overflow-hidden
          "
        >
          {/* HEADER */}

          <Suspense fallback={<HeaderFallback />}>
            <AdminHeader onOpenMobile={() => setMobileOpen(true)} />
          </Suspense>

          {/* CONTENIDO */}

          <main
            className="
              min-h-0 flex-1
              overflow-y-auto
              overflow-x-hidden
            "
          >
            <div
              className="
                mx-auto w-full
                max-w-[1800px]
                p-4 sm:p-6 2xl:p-8
              "
            >
              <Suspense fallback={<ContentFallback />}>{children}</Suspense>
            </div>
          </main>
        </div>

        {/* ================================= */}
        {/* NOTIFICACIONES EMERGENTES         */}
        {/* ================================= */}

        <Toaster
          position="top-right"
          richColors
          closeButton
          duration={4000}
          visibleToasts={3}
        />
      </div>
    </NotificationProvider>
  );
}
