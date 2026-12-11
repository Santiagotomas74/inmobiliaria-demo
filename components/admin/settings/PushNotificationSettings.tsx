"use client";

import { useEffect, useState } from "react";

import {
  Bell,
  BellRing,
  BellOff,
  Monitor,
  Smartphone,
  MessageSquare,
  ClipboardList,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  Send,
  Eye,
  EyeOff,
  RefreshCw,
  KeyRound,
} from "lucide-react";

import { useWebPush } from "@/hooks/useWebPush";

/* ========================================= */
/* PROPS                                     */
/* ========================================= */

interface Props {
  onBusyChange?: (busy: boolean) => void;
}
/* ========================================= */
/* COMPONENT                                 */
/* ========================================= */

export default function PushNotificationSettings({ onBusyChange }: Props) {
  const {
    status,
    permission,
    loading,
    busy,
    action,
    isActive,
    error,
    requiresInstallation,
    activate,
    deactivate,
    sendTest,
    refreshStatus,
  } = useWebPush();

  const [secret, setSecret] = useState("");
  const [showSecret, setShowSecret] = useState(false);
  /* ========================================= */
  /* NOTIFY PARENT BUSY STATE                  */
  /* ========================================= */

  useEffect(() => {
    onBusyChange?.(busy);
  }, [busy, onBusyChange]);

  useEffect(() => {
    return () => {
      onBusyChange?.(false);
    };
  }, [onBusyChange]);

  /* ======================================= */
  /* DERIVED STATE                           */
  /* ======================================= */

  const canOperate =
    !loading &&
    !busy &&
    secret.trim().length > 0 &&
    (status === "active" || status === "inactive");

  /* ======================================= */
  /* HANDLERS                                */
  /* ======================================= */

  const handleActivate = async () => {
    await activate(secret);
  };

  const handleDeactivate = async () => {
    await deactivate(secret);
  };

  const handleTest = async () => {
    await sendTest(secret);
  };

  /* ======================================= */
  /* RENDER                                  */
  /* ======================================= */

  return (
    <section className="space-y-5">
      {/* =================================== */}
      {/* HEADER                              */}
      {/* =================================== */}

      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <BellRing size={22} />
        </div>

        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Notificaciones Push
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Recibí notificaciones de nuevas consultas y tasaciones, incluso
            cuando no tengas abierta la página.
          </p>
        </div>
      </div>

      {/* =================================== */}
      {/* DEVICE STATUS                       */}
      {/* =================================== */}

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
              <Monitor size={23} />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Este dispositivo
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Administrá las notificaciones de este navegador.
              </p>
            </div>
          </div>

          {/* STATUS BADGE */}

          {loading ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
              <LoaderCircle size={13} className="animate-spin" />
              Verificando
            </span>
          ) : isActive ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Suscripto
            </span>
          ) : status === "denied" ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700">
              <span className="h-2 w-2 rounded-full bg-red-500" />
              Bloqueado
            </span>
          ) : status === "unsupported" ? (
            <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700">
              No disponible
            </span>
          ) : status === "error" ? (
            <span className="rounded-full bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700">
              Error
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
              <span className="h-2 w-2 rounded-full bg-slate-400" />
              Desactivado
            </span>
          )}
        </div>

        {/* ================================= */}
        {/* PERMISSION STATUS                 */}
        {/* ================================= */}

        {!loading && status !== "unsupported" && (
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <div>
              <p className="text-xs font-medium text-slate-700">
                Permiso del navegador
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {permission === "granted"
                  ? "Permiso concedido"
                  : permission === "denied"
                    ? "Permiso bloqueado"
                    : "Pendiente de autorización"}
              </p>
            </div>

            <button
              type="button"
              onClick={() => void refreshStatus()}
              disabled={busy}
              title="Actualizar estado"
              aria-label="Actualizar estado"
              className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50 hover:text-slate-800 disabled:opacity-50"
            >
              <RefreshCw size={16} />
            </button>
          </div>
        )}
      </div>

      {/* =================================== */}
      {/* IOS INSTALLATION                    */}
      {/* =================================== */}

      {requiresInstallation && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
          <div className="flex items-start gap-3">
            <Smartphone size={21} className="mt-0.5 shrink-0 text-blue-600" />

            <div>
              <h3 className="text-sm font-semibold text-blue-900">
                Instalación necesaria
              </h3>

              <p className="mt-1 text-xs leading-relaxed text-blue-800">
                Para recibir notificaciones en iPhone o iPad, necesitás agregar
                la aplicación a la pantalla de inicio.
              </p>

              <ol className="mt-3 list-decimal space-y-1.5 pl-4 text-xs text-blue-800">
                <li>Abrí la página desde Safari.</li>
                <li>Presioná el botón Compartir.</li>
                <li>Seleccioná Agregar a inicio.</li>
                <li>Abrí la aplicación instalada.</li>
                <li>Activá las notificaciones.</li>
              </ol>

              <p className="mt-3 text-xs text-blue-700">
                Requiere iOS o iPadOS 16.4 o posterior.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* =================================== */}
      {/* UNSUPPORTED BROWSER                 */}
      {/* =================================== */}

      {status === "unsupported" && !requiresInstallation && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <AlertCircle size={19} className="shrink-0 text-amber-600" />

          <div>
            <p className="text-sm font-semibold text-amber-900">
              Notificaciones no disponibles
            </p>

            <p className="mt-1 text-xs leading-relaxed text-amber-800">
              Este navegador o conexión no admite notificaciones Push. Utilizá
              un navegador compatible mediante HTTPS o localhost.
            </p>
          </div>
        </div>
      )}

      {/* =================================== */}
      {/* DENIED PERMISSION                   */}
      {/* =================================== */}

      {status === "denied" && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <BellOff size={20} className="shrink-0 text-red-600" />

          <div>
            <p className="text-sm font-semibold text-red-900">
              Permiso de notificaciones bloqueado
            </p>

            <p className="mt-1 text-xs leading-relaxed text-red-800">
              Accedé a la configuración de permisos del sitio desde tu
              navegador, habilitá las notificaciones y actualizá el estado.
            </p>
          </div>
        </div>
      )}

      {/* =================================== */}
      {/* ERROR                               */}
      {/* =================================== */}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4"
        >
          <AlertCircle size={18} className="shrink-0 text-red-600" />

          <p className="text-xs leading-relaxed text-red-800">{error}</p>
        </div>
      )}

      {/* =================================== */}
      {/* NOTIFICATION TYPES                  */}
      {/* =================================== */}

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h3 className="text-sm font-semibold text-slate-900">
          Notificaciones disponibles
        </h3>

        <p className="mt-1 text-xs text-slate-500">
          Recibirás avisos automáticos de los siguientes eventos una vez
          completada su integración.
        </p>

        <div className="mt-4 space-y-3">
          {/* CONTACTS */}

          <div className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50 p-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
              <MessageSquare size={18} />
            </div>

            <div className="flex-1">
              <p className="text-sm font-medium text-slate-800">
                Nuevas consultas
              </p>

              <p className="mt-0.5 text-xs text-slate-500">
                Consultas recibidas desde la web pública.
              </p>
            </div>

            <Bell size={16} className="shrink-0 text-slate-400" />
          </div>

          {/* VALUATIONS */}

          <div className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50 p-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-purple-100 text-purple-600">
              <ClipboardList size={18} />
            </div>

            <div className="flex-1">
              <p className="text-sm font-medium text-slate-800">
                Nuevas tasaciones
              </p>

              <p className="mt-0.5 text-xs text-slate-500">
                Solicitudes de tasación de propiedades.
              </p>
            </div>

            <Bell size={16} className="shrink-0 text-slate-400" />
          </div>
        </div>
      </div>

      {/* =================================== */}
      {/* AUTHORIZATION AND ACTIONS           */}
      {/* =================================== */}

      {(status === "active" || status === "inactive") && (
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-start gap-2">
            <KeyRound size={18} className="mt-0.5 text-slate-500" />

            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Autorización
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Ingresá la clave de activación para administrar las
                notificaciones de este dispositivo.
              </p>
            </div>
          </div>

          {/* SECRET INPUT */}

          <div className="mt-4">
            <label
              htmlFor="push-authorization"
              className="mb-1.5 block text-xs font-medium text-slate-700"
            >
              Clave de autorización
            </label>

            <div className="relative">
              <input
                id="push-authorization"
                type={showSecret ? "text" : "password"}
                value={secret}
                onChange={(event) => setSecret(event.target.value)}
                placeholder="Ingresá la clave de activación"
                disabled={busy}
                autoComplete="off"
                spellCheck={false}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 pr-11 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
              />

              <button
                type="button"
                onClick={() => setShowSecret((previous) => !previous)}
                aria-label={showSecret ? "Ocultar clave" : "Mostrar clave"}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-700"
              >
                {showSecret ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>

            <p className="mt-2 text-xs text-slate-400">
              La clave no se guarda permanentemente en este navegador.
            </p>
          </div>

          {/* ================================= */}
          {/* ACTION BUTTONS                    */}
          {/* ================================= */}

          <div className="mt-5 flex flex-wrap gap-2.5">
            {!isActive ? (
              <button
                type="button"
                onClick={handleActivate}
                disabled={!canOperate}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {action === "activate" ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <Bell size={16} />
                )}

                {action === "activate"
                  ? "Activando..."
                  : "Activar notificaciones"}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleTest}
                  disabled={!canOperate}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {action === "test" ? (
                    <LoaderCircle size={16} className="animate-spin" />
                  ) : (
                    <Send size={16} />
                  )}

                  {action === "test"
                    ? "Enviando..."
                    : "Enviar notificación de prueba"}
                </button>

                <button
                  type="button"
                  onClick={handleDeactivate}
                  disabled={!canOperate}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {action === "deactivate" ? (
                    <LoaderCircle size={16} className="animate-spin" />
                  ) : (
                    <BellOff size={16} />
                  )}

                  {action === "deactivate"
                    ? "Desactivando..."
                    : "Desactivar notificaciones"}
                </button>

                <button
                  type="button"
                  onClick={handleActivate}
                  disabled={!canOperate}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {action === "activate" ? (
                    <LoaderCircle size={16} className="animate-spin" />
                  ) : (
                    <RefreshCw size={16} />
                  )}
                  Sincronizar suscripción
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* =================================== */}
      {/* ACTIVE INFORMATION                  */}
      {/* =================================== */}

      {isActive && (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <CheckCircle2 size={20} className="shrink-0 text-emerald-600" />

          <div>
            <p className="text-sm font-semibold text-emerald-900">
              Suscripción disponible
            </p>

            <p className="mt-1 text-xs leading-relaxed text-emerald-800">
              Este navegador tiene una suscripción Push. Enviá una notificación
              de prueba para comprobar que continúa registrada y funciona
              correctamente.
            </p>
          </div>
        </div>
      )}

      {/* =================================== */}
      {/* SECURITY INFORMATION                */}
      {/* =================================== */}

      <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <ShieldCheck size={20} className="shrink-0 text-slate-500" />

        <div>
          <p className="text-xs font-semibold text-slate-700">
            Privacidad y seguridad
          </p>

          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            Las notificaciones no mostrarán información personal de los
            clientes. Para consultar los detalles, deberás ingresar al panel
            administrativo.
          </p>
        </div>
      </div>
    </section>
  );
}
