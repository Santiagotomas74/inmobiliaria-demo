"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { toast } from "sonner";

import {
  getVapidPublicKey,
  isIOSDevice,
  isStandaloneMode,
  isWebPushSupported,
  registerPushServiceWorker,
  serializePushSubscription,
} from "@/lib/push/pushClientUtils";

import {
  registerPushSubscription,
  removePushSubscription,
  sendPushTest,
  PushServiceError,
} from "@/services/pushService";

import type { WebPushState } from "@/types/push";

/* ========================================= */
/* INITIAL STATE                             */
/* ========================================= */

const INITIAL_STATE: WebPushState = {
  status: "loading",
  supported: false,
  permission: "default",
  subscription: null,
  error: null,
};

/* ========================================= */
/* TYPES                                     */
/* ========================================= */

type PushAction = "activate" | "deactivate" | "test" | null;

/* ========================================= */
/* ERROR MESSAGE                             */
/* ========================================= */

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Ocurrió un error inesperado.";
}

/* ========================================= */
/* HOOK                                      */
/* ========================================= */

export function useWebPush() {
  const [state, setState] = useState<WebPushState>(INITIAL_STATE);

  const [action, setAction] = useState<PushAction>(null);

  const [requiresInstallation, setRequiresInstallation] = useState(false);

  const mountedRef = useRef(false);

  const busyRef = useRef(false);

  const registrationRef = useRef<ServiceWorkerRegistration | null>(null);

  /* ======================================= */
  /* SAFE STATE UPDATE                       */
  /* ======================================= */

  const updateState = useCallback((values: Partial<WebPushState>) => {
    if (!mountedRef.current) {
      return;
    }

    setState((previous) => ({
      ...previous,
      ...values,
    }));
  }, []);

  /* ======================================= */
  /* GET REGISTRATION                        */
  /* ======================================= */

  const getRegistration = useCallback(async () => {
    if (registrationRef.current) {
      return registrationRef.current;
    }

    const registration = await registerPushServiceWorker();

    registrationRef.current = registration;

    return registration;
  }, []);

  /* ======================================= */
  /* CHECK SUBSCRIPTION STATUS               */
  /* ======================================= */

  const refreshStatus = useCallback(async () => {
    if (busyRef.current) {
      return;
    }

    try {
      const supported = isWebPushSupported();

      const requiresInstall = isIOSDevice() && !isStandaloneMode();

      if (mountedRef.current) {
        setRequiresInstallation(requiresInstall);
      }

      if (!supported || requiresInstall) {
        updateState({
          status: "unsupported",
          supported: false,
          subscription: null,
          error: null,
        });

        return;
      }

      const permission = Notification.permission;

      if (permission === "denied") {
        updateState({
          status: "denied",
          supported: true,
          permission,
          subscription: null,
          error: null,
        });

        return;
      }

      const registration = await getRegistration();

      const subscription = await registration.pushManager.getSubscription();

      if (busyRef.current) {
        return;
      }

      updateState({
        supported: true,
        permission: Notification.permission,

        status:
          subscription && Notification.permission === "granted"
            ? "active"
            : "inactive",

        subscription: subscription
          ? serializePushSubscription(subscription)
          : null,

        error: null,
      });
    } catch (error) {
      if (busyRef.current) {
        return;
      }

      updateState({
        status: "error",
        error: getErrorMessage(error),
      });
    }
  }, [getRegistration, updateState]);

  /* ======================================= */
  /* INITIALIZATION                          */
  /* ======================================= */

  useEffect(() => {
    mountedRef.current = true;

    const timeoutId = window.setTimeout(() => {
      void refreshStatus();
    }, 0);

    const handleFocus = () => {
      void refreshStatus();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void refreshStatus();
      }
    };

    window.addEventListener("focus", handleFocus);

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      mountedRef.current = false;

      window.clearTimeout(timeoutId);

      window.removeEventListener("focus", handleFocus);

      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [refreshStatus]);

  /* ======================================= */
  /* ACTIVATE NOTIFICATIONS                  */
  /* ======================================= */

  const activate = useCallback(
    async (secret: string): Promise<boolean> => {
      if (busyRef.current) {
        return false;
      }

      if (!secret.trim()) {
        toast.error("Ingresá la clave de autorización.");

        return false;
      }

      if (!isWebPushSupported() || (isIOSDevice() && !isStandaloneMode())) {
        toast.error("Este dispositivo no admite Web Push en este modo.");

        return false;
      }

      busyRef.current = true;
      setAction("activate");

      let newSubscription: PushSubscription | null = null;

      try {
        /* ================================= */
        /* REQUEST PERMISSION                */
        /* ================================= */

        const permission = await Notification.requestPermission();

        updateState({
          permission,
        });

        if (permission !== "granted") {
          updateState({
            status: permission === "denied" ? "denied" : "inactive",

            subscription: null,
          });

          toast.error("No se concedió el permiso de notificaciones.");

          return false;
        }

        /* ================================= */
        /* GET SERVICE WORKER                */
        /* ================================= */

        const registration = await getRegistration();

        /* ================================= */
        /* GET EXISTING SUBSCRIPTION         */
        /* ================================= */

        let subscription = await registration.pushManager.getSubscription();

        /* ================================= */
        /* CREATE SUBSCRIPTION               */
        /* ================================= */

        if (!subscription) {
          subscription = await registration.pushManager.subscribe({
            userVisibleOnly: true,

            applicationServerKey: getVapidPublicKey(),
          });

          newSubscription = subscription;
        }

        /* ================================= */
        /* SERIALIZE SUBSCRIPTION            */
        /* ================================= */

        const data = serializePushSubscription(subscription);

        /* ================================= */
        /* REGISTER IN MONGODB               */
        /* ================================= */

        await registerPushSubscription(data, secret);

        /* ================================= */
        /* UPDATE STATE                      */
        /* ================================= */

        updateState({
          status: "active",
          supported: true,
          permission: "granted",
          subscription: data,
          error: null,
        });

        toast.success("Notificaciones Push activadas correctamente.");

        return true;
      } catch (error) {
        /* ================================= */
        /* ROLLBACK NEW SUBSCRIPTION         */
        /* ================================= */

        if (newSubscription) {
          await newSubscription.unsubscribe().catch(() => false);
        }

        const message = getErrorMessage(error);

        updateState({
          error: message,
        });

        toast.error(message);

        return false;
      } finally {
        busyRef.current = false;

        if (mountedRef.current) {
          setAction(null);
        }

        void refreshStatus();
      }
    },
    [getRegistration, refreshStatus, updateState],
  );

  /* ======================================= */
  /* DEACTIVATE NOTIFICATIONS                */
  /* ======================================= */

  const deactivate = useCallback(
    async (secret: string): Promise<boolean> => {
      if (busyRef.current) {
        return false;
      }

      if (!secret.trim()) {
        toast.error("Ingresá la clave de autorización.");

        return false;
      }

      busyRef.current = true;
      setAction("deactivate");

      try {
        const registration = await getRegistration();

        const subscription = await registration.pushManager.getSubscription();

        if (!subscription) {
          updateState({
            status: "inactive",
            subscription: null,
            error: null,
          });

          return true;
        }

        /* ================================= */
        /* REMOVE FROM MONGODB               */
        /* ================================= */

        await removePushSubscription(subscription.endpoint, secret);

        /* ================================= */
        /* UNSUBSCRIBE BROWSER               */
        /* ================================= */

        const unsubscribed = await subscription.unsubscribe();

        if (!unsubscribed) {
          const remaining = await registration.pushManager.getSubscription();

          if (remaining) {
            throw new Error(
              "La suscripción fue eliminada del servidor, pero no se pudo cancelar en el navegador. Volvé a intentar.",
            );
          }
        }

        updateState({
          status: "inactive",
          subscription: null,
          error: null,
        });

        toast.success("Notificaciones Push desactivadas.");

        return true;
      } catch (error) {
        const message = getErrorMessage(error);

        updateState({
          error: message,
        });

        toast.error(message);

        return false;
      } finally {
        busyRef.current = false;

        if (mountedRef.current) {
          setAction(null);
        }

        void refreshStatus();
      }
    },
    [getRegistration, refreshStatus, updateState],
  );

  /* ======================================= */
  /* SEND TEST NOTIFICATION                  */
  /* ======================================= */

  const sendTest = useCallback(
    async (secret: string): Promise<boolean> => {
      if (busyRef.current) {
        return false;
      }

      if (!secret.trim()) {
        toast.error("Ingresá la clave de autorización.");

        return false;
      }

      busyRef.current = true;
      setAction("test");

      try {
        const registration = await getRegistration();

        const subscription = await registration.pushManager.getSubscription();

        if (!subscription) {
          updateState({
            status: "inactive",
            subscription: null,
          });

          toast.error("Primero activá las notificaciones.");

          return false;
        }

        await sendPushTest(subscription.endpoint, secret);

        updateState({
          error: null,
        });

        toast.success("Notificación de prueba enviada.");

        return true;
      } catch (error) {
        const message = getErrorMessage(error);

        updateState({
          error: message,
        });

        if (
          error instanceof PushServiceError &&
          (error.status === 404 || error.status === 410)
        ) {
          try {
            const registration = await getRegistration();

            const subscription =
              await registration.pushManager.getSubscription();

            await subscription?.unsubscribe();

            updateState({
              status: "inactive",
              subscription: null,
            });
          } catch {
            // El estado se verificará nuevamente.
          }
        }

        toast.error(message);

        return false;
      } finally {
        busyRef.current = false;

        if (mountedRef.current) {
          setAction(null);
        }

        void refreshStatus();
      }
    },
    [getRegistration, refreshStatus, updateState],
  );

  /* ======================================= */
  /* RETURN                                  */
  /* ======================================= */

  return {
    ...state,

    action,

    loading: state.status === "loading",

    busy: action !== null,

    isActive: state.status === "active",

    requiresInstallation,

    activate,

    deactivate,

    sendTest,

    refreshStatus,
  };
}
