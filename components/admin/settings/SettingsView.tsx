"use client";

import { useEffect, useState, useRef } from "react";

import {
  Settings,
  Building2,
  Palette,
  Phone,
  Globe,
  LayoutTemplate,
  BellRing,
  MapPin,
  BookOpen,
  Save,
  RotateCcw,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Info,
  type LucideIcon,
} from "lucide-react";

import { toast } from "sonner";

import { getSettings, updateSettings } from "@/services/settingsService";

import { deleteImage } from "@/services/uploadService";

import { settingsSchema } from "@/validations/settings";

import { DEFAULT_SETTINGS } from "@/config/defaultSettings";

import type { SettingsData, SettingsSection } from "@/types/settings";

import GeneralSettings from "./GeneralSettings";
import BrandingSettings from "./BrandingSettings";
import ContactSettings from "./ContactSettings";
import SocialSettings from "./SocialSettings";
import WebsiteSettings from "./WebsiteSettings";
import LocationSettings from "./LocationSettings";

import InstitutionalSettings from "./institutional/InstitutionalSettings";
import PushNotificationSettings from "./PushNotificationSettings";

import { getSettingsImages, extractSettingsData } from "./settingsUtils";

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */
type SettingsTab = SettingsSection | "institutional" | "notifications";
/* ========================================= */
/* PESTAÑAS                                  */
/* ========================================= */

const TABS: {
  id: SettingsTab;
  label: string;
  description: string;
  icon: LucideIcon;
}[] = [
  {
    id: "general",
    label: "General",
    description: "Información comercial",
    icon: Building2,
  },
  {
    id: "branding",
    label: "Identidad visual",
    description: "Logotipo y colores",
    icon: Palette,
  },
  {
    id: "contact",
    label: "Contacto",
    description: "Teléfonos y horarios",
    icon: Phone,
  },
  {
    id: "social",
    label: "Redes sociales",
    description: "Perfiles oficiales",
    icon: Globe,
  },
  {
    id: "website",
    label: "Sitio web",
    description: "Contenido y SEO",
    icon: LayoutTemplate,
  },
  {
    id: "location",
    label: "Ubicación",
    description: "Oficina y mapa",
    icon: MapPin,
  },
  {
    id: "institutional",
    label: "Contenido institucional",
    description: "Historia, valores y servicios",
    icon: BookOpen,
  },
  {
    id: "notifications",
    label: "Notificaciones",
    description: "Alertas Push del dispositivo",
    icon: BellRing,
  },
];

/* ========================================= */
/* COMPONENTE PRINCIPAL                      */
/* ========================================= */

export default function SettingsView() {
  const [data, setData] = useState<SettingsData>(() =>
    structuredClone(DEFAULT_SETTINGS),
  );

  const [originalData, setOriginalData] = useState<SettingsData>(() =>
    structuredClone(DEFAULT_SETTINGS),
  );

  const [activeTab, setActiveTab] = useState<SettingsTab>("general");

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [uploading, setUploading] = useState(false);

  const [resetting, setResetting] = useState(false);

  const [loadError, setLoadError] = useState("");

  const [error, setError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);

  const [updatedAt, setUpdatedAt] = useState<string | undefined>();

  const [savedMessage, setSavedMessage] = useState(false);

  /* ========================================= */
  /* ESTADOS INSTITUCIONALES                   */
  /* ========================================= */

  const [institutionalMounted, setInstitutionalMounted] = useState(false);

  const [institutionalDirty, setInstitutionalDirty] = useState(false);

  const [institutionalBusy, setInstitutionalBusy] = useState(false);
  /* ========================================= */
  /* ESTADOS DE NOTIFICACIONES                 */
  /* ========================================= */

  const [pushBusy, setPushBusy] = useState(false);

  /* ========================================= */
  /* REFERENCIAS                               */
  /* ========================================= */

  const busyRef = useRef(false);

  const uploadingRef = useRef(false);
  /* ========================================= */
  /* ESTADOS DERIVADOS                         */
  /* ========================================= */

  const busy = saving || uploading || resetting;

  const dirty = JSON.stringify(data) !== JSON.stringify(originalData);

  const isInstitutional = activeTab === "institutional";

  const isNotifications = activeTab === "notifications";

  const isGeneralSettings = !isInstitutional && !isNotifications;

  const globalBusy = busy || institutionalBusy || pushBusy;

  const globalDirty = dirty || institutionalDirty;

  const protectedIds = getSettingsImages(originalData).map(
    (image) => image.publicId,
  );
  /* ========================================= */
  /* CARGAR CONFIGURACIÓN                      */
  /* ========================================= */

  useEffect(() => {
    const controller = new AbortController();

    const timeout = window.setTimeout(async () => {
      try {
        setLoading(true);

        setLoadError("");

        const settings = await getSettings(controller.signal);

        if (controller.signal.aborted) return;

        const editableData = extractSettingsData(settings);

        setData(editableData);

        setOriginalData(structuredClone(editableData));

        setUpdatedAt(settings.updatedAt);

        setSavedMessage(false);
      } catch (error) {
        if (controller.signal.aborted) return;

        setLoadError(
          error instanceof Error
            ? error.message
            : "No se pudo cargar la configuración",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 0);

    return () => {
      window.clearTimeout(timeout);

      controller.abort();
    };
  }, [refreshKey]);

  /* ========================================= */
  /* ADVERTENCIA DE CAMBIOS PENDIENTES         */
  /* ========================================= */

  useEffect(() => {
    if (!globalDirty && !globalBusy) return;

    function handleBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();

      event.returnValue = "";
    }

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [globalDirty, globalBusy]);

  /* ========================================= */
  /* CAMBIAR PESTAÑA                           */
  /* ========================================= */

  function handleTabChange(tab: SettingsTab) {
    if (globalBusy || busyRef.current || uploadingRef.current) {
      return;
    }

    if (tab === "institutional") {
      setInstitutionalMounted(true);
    }

    setActiveTab(tab);
  }

  /* ========================================= */
  /* ACTUALIZAR UNA SECCIÓN                    */
  /* ========================================= */

  function handleChange<T extends SettingsSection>(
    section: T,
    values: Partial<SettingsData[T]>,
  ) {
    setData((previous) => ({
      ...previous,

      [section]: {
        ...previous[section],
        ...values,
      },
    }));

    setError("");

    setSavedMessage(false);
  }

  /* ========================================= */
  /* CONTROLAR CARGA DE IMÁGENES               */
  /* ========================================= */

  function handleBusyChange(value: boolean) {
    uploadingRef.current = value;

    setUploading(value);
  }

  /* ========================================= */
  /* LIMPIAR IMÁGENES NO UTILIZADAS            */
  /* ========================================= */

  async function cleanupImages(
    previousData: SettingsData,
    nextData: SettingsData,
  ) {
    const nextIds = new Set(
      getSettingsImages(nextData).map((image) => image.publicId),
    );

    const idsToDelete = [
      ...new Set(
        getSettingsImages(previousData)
          .map((image) => image.publicId)
          .filter((publicId) => !nextIds.has(publicId)),
      ),
    ];

    const results = await Promise.allSettled(
      idsToDelete.map((publicId) => deleteImage(publicId)),
    );

    if (results.some((result) => result.status === "rejected")) {
      toast.warning("No se pudieron eliminar algunas imágenes antiguas");
    }
  }

  /* ========================================= */
  /* GUARDAR CONFIGURACIÓN GENERAL             */
  /* ========================================= */

  async function handleSave() {
    if (
      globalBusy ||
      busyRef.current ||
      uploadingRef.current ||
      !dirty ||
      !isGeneralSettings
    ) {
      return;
    }

    const validation = settingsSchema.safeParse(data);

    if (!validation.success) {
      const issue = validation.error.issues[0];

      const section = issue?.path[0];

      if (
        typeof section === "string" &&
        TABS.some(
          (tab) =>
            tab.id === section &&
            tab.id !== "institutional" &&
            tab.id !== "notifications",
        )
      ) {
        setActiveTab(section as SettingsSection);
      }

      const message = issue?.message || "Revisá la configuración ingresada";

      setError(message);

      toast.error(message);

      return;
    }

    try {
      busyRef.current = true;

      setSaving(true);

      setError("");

      const updated = await updateSettings(validation.data);

      const savedData = extractSettingsData(updated);

      /* ACTUALIZAR ESTADO LOCAL */

      setData(savedData);

      setOriginalData(structuredClone(savedData));

      setUpdatedAt(updated.updatedAt);

      setSavedMessage(true);

      toast.success("Configuración guardada correctamente");

      /* ELIMINAR IMÁGENES REEMPLAZADAS */

      await cleanupImages(originalData, savedData);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "No se pudo guardar la configuración";

      setError(message);

      toast.error(message);
    } finally {
      busyRef.current = false;

      setSaving(false);
    }
  }

  /* ========================================= */
  /* RESTAURAR CAMBIOS GENERALES                */
  /* ========================================= */

  async function handleReset() {
    if (
      globalBusy ||
      busyRef.current ||
      uploadingRef.current ||
      !dirty ||
      !isGeneralSettings
    ) {
      return;
    }

    const confirmed = window.confirm(
      "¿Querés descartar todos los cambios de configuración general sin guardar?",
    );

    if (!confirmed) return;

    try {
      busyRef.current = true;

      setResetting(true);

      /* ELIMINAR IMÁGENES TEMPORALES */

      await cleanupImages(data, originalData);

      setData(structuredClone(originalData));

      setError("");

      setSavedMessage(false);

      toast.info("Se restauró la configuración guardada");
    } finally {
      busyRef.current = false;

      setResetting(false);
    }
  }

  /* ========================================= */
  /* RENDERIZAR PESTAÑA                        */
  /* ========================================= */

  function renderSection() {
    switch (activeTab) {
      /* GENERAL */

      case "general":
        return (
          <GeneralSettings
            data={data.general}
            onChange={(values) => handleChange("general", values)}
            disabled={globalBusy}
          />
        );

      /* IDENTIDAD VISUAL */

      case "branding":
        return (
          <BrandingSettings
            data={data.branding}
            businessName={data.general.businessName}
            onChange={(values) => handleChange("branding", values)}
            protectedIds={protectedIds}
            onBusyChange={handleBusyChange}
            disabled={globalBusy}
          />
        );

      /* CONTACTO */

      case "contact":
        return (
          <ContactSettings
            data={data.contact}
            onChange={(values) => handleChange("contact", values)}
            disabled={globalBusy}
          />
        );

      /* REDES SOCIALES */

      case "social":
        return (
          <SocialSettings
            data={data.social}
            onChange={(values) => handleChange("social", values)}
            disabled={globalBusy}
          />
        );

      /* SITIO WEB */

      case "website":
        return (
          <WebsiteSettings
            data={data.website}
            onChange={(values) => handleChange("website", values)}
            protectedIds={protectedIds}
            onBusyChange={handleBusyChange}
            disabled={globalBusy}
          />
        );

      /* UBICACIÓN */

      case "location":
        return (
          <LocationSettings
            data={data.location}
            onChange={(values) => handleChange("location", values)}
            disabled={globalBusy}
          />
        );

      /* CONTENIDO INSTITUCIONAL */

      case "institutional":
        return null;

      /* NOTIFICACIONES PUSH */

      case "notifications":
        return null;

      default:
        return null;
    }
  }

  /* ========================================= */
  /* ESTADO DE CARGA                           */
  /* ========================================= */

  if (loading) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center gap-4">
        <LoaderCircle size={35} className="animate-spin text-blue-600" />

        <p className="text-sm text-slate-500">Cargando configuración...</p>
      </div>
    );
  }

  /* ========================================= */
  /* ERROR DE CARGA                            */
  /* ========================================= */

  if (loadError) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center p-6 text-center">
        <AlertCircle size={40} className="text-red-500" />

        <h2 className="mt-4 font-semibold text-slate-800">
          No se pudo cargar la configuración
        </h2>

        <p className="mt-2 text-sm text-slate-500">{loadError}</p>

        <button
          type="button"
          onClick={() => setRefreshKey((previous) => previous + 1)}
          className="mt-5 flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white"
        >
          <RefreshCw size={16} />
          Reintentar
        </button>
      </div>
    );
  }

  /* ========================================= */
  /* RENDERIZADO PRINCIPAL                     */
  /* ========================================= */

  return (
    <div className="mx-auto max-w-[1500px] space-y-5 pb-6">
      {/* ===================================== */}
      {/* ENCABEZADO                            */}
      {/* ===================================== */}

      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-blue-600">
            <Settings size={25} />
          </div>

          <div>
            <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
              Configuración
            </h1>

            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              Personalizá la identidad y el sitio web de tu inmobiliaria.
            </p>
          </div>
        </div>

        {/* ESTADO GLOBAL */}

        {globalBusy ? (
          <div className="flex items-center gap-2 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700">
            <LoaderCircle size={15} className="animate-spin" />
            Procesando cambios...
          </div>
        ) : globalDirty ? (
          <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-700">
            <AlertCircle size={15} />
            Cambios sin guardar
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
            <CheckCircle2 size={15} />
            Sin cambios pendientes
          </div>
        )}
      </header>

      {/* ===================================== */}
      {/* INFORMACIÓN                           */}
      {/* ===================================== */}

      <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
        <Info size={19} className="shrink-0 text-blue-600" />

        <div>
          <p className="text-xs font-semibold text-blue-800">
            {isNotifications
              ? "Notificaciones Push del dispositivo"
              : isInstitutional
                ? "Personalización del contenido institucional"
                : "Personalización de la inmobiliaria"}
          </p>

          <p className="mt-1 text-xs leading-relaxed text-blue-700">
            {isNotifications
              ? "Activá las notificaciones en este dispositivo para recibir avisos de nuevas consultas y tasaciones, incluso cuando no tengas abierta la página. Los cambios se aplican automáticamente."
              : isInstitutional
                ? "Administrá la presentación, historia, misión, visión, valores y servicios de tu inmobiliaria. Los cambios institucionales se guardan de manera independiente."
                : "Podés modificar diferentes secciones y guardar todos los cambios de configuración general juntos. Los valores guardados serán utilizados por el sitio público en las secciones integradas."}
          </p>
        </div>
      </div>

      {/* ===================================== */}
      {/* AVISO DE CAMBIOS EN OTRA SECCIÓN       */}
      {/* ===================================== */}

      {!isGeneralSettings && dirty && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-start gap-2">
            <AlertCircle size={17} className="mt-0.5 shrink-0 text-amber-600" />

            <div>
              <p className="text-xs font-semibold text-amber-800">
                Tenés cambios pendientes en la configuración general.
              </p>

              <p className="mt-1 text-xs text-amber-700">
                Tus modificaciones se conservarán mientras permanezcas en
                Configuración.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={globalBusy}
            onClick={() => handleTabChange("general")}
            className="rounded-lg border border-amber-200 bg-white px-3 py-2 text-xs font-semibold text-amber-700 hover:bg-amber-100 disabled:opacity-50"
          >
            Volver a configuración general
          </button>
        </div>
      )}

      {!isInstitutional && institutionalDirty && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-start gap-2">
            <AlertCircle size={17} className="mt-0.5 shrink-0 text-amber-600" />

            <div>
              <p className="text-xs font-semibold text-amber-800">
                Tenés cambios pendientes en el contenido institucional.
              </p>

              <p className="mt-1 text-xs text-amber-700">
                Recordá guardar esos cambios antes de abandonar la
                configuración.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={globalBusy}
            onClick={() => handleTabChange("institutional")}
            className="rounded-lg border border-amber-200 bg-white px-3 py-2 text-xs font-semibold text-amber-700 hover:bg-amber-100 disabled:opacity-50"
          >
            Ver contenido institucional
          </button>
        </div>
      )}

      {/* ===================================== */}
      {/* CONTENIDO PRINCIPAL                   */}
      {/* ===================================== */}

      <div className="grid items-start gap-5 lg:grid-cols-[230px_minmax(0,1fr)] xl:grid-cols-[260px_minmax(0,1fr)]">
        {/* =================================== */}
        {/* MENÚ DE CONFIGURACIÓN               */}
        {/* =================================== */}

        <aside className="overflow-hidden rounded-xl border border-slate-200 bg-white p-2 shadow-sm lg:sticky lg:top-0">
          <nav
            aria-label="Secciones de configuración"
            className="grid grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-1"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;

              const selected = activeTab === tab.id;

              const hasPendingChanges =
                tab.id === "institutional"
                  ? institutionalDirty
                  : tab.id === "general" && dirty;

              return (
                <button
                  key={tab.id}
                  type="button"
                  disabled={globalBusy}
                  aria-pressed={selected}
                  onClick={() => handleTabChange(tab.id)}
                  className={`
                    flex min-w-0 items-center gap-3
                    rounded-lg border px-3 py-3
                    text-left transition-colors
                    disabled:opacity-60
                    ${
                      selected
                        ? "border-blue-100 bg-blue-50 text-blue-700"
                        : "border-transparent text-slate-600 hover:bg-slate-50"
                    }
                  `}
                >
                  <Icon size={19} className="shrink-0" />

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold">{tab.label}</p>

                    <p className="mt-1 hidden text-[11px] text-slate-400 xl:block">
                      {tab.description}
                    </p>
                  </div>

                  {hasPendingChanges && (
                    <span
                      title="Cambios pendientes"
                      aria-label="Cambios pendientes"
                      className="h-2 w-2 shrink-0 rounded-full bg-amber-500"
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* =================================== */}
        {/* SECCIÓN ACTIVA                      */}
        {/* =================================== */}

        <main className="min-w-0 space-y-5">
          {/* ================================= */}
          {/* CONTENIDO INSTITUCIONAL           */}
          {/* ================================= */}

          {institutionalMounted && (
            <div className={isInstitutional ? "block" : "hidden"}>
              <InstitutionalSettings
                onDirtyChange={setInstitutionalDirty}
                onBusyChange={setInstitutionalBusy}
              />
            </div>
          )}
          {/* ================================= */}
          {/* NOTIFICACIONES PUSH               */}
          {/* ================================= */}

          {isNotifications && (
            <PushNotificationSettings onBusyChange={setPushBusy} />
          )}
          {/* ================================= */}
          {/* CONFIGURACIÓN GENERAL             */}
          {/* ================================= */}

          {isGeneralSettings && (
            <>
              {renderSection()}

              {/* ERROR DE VALIDACIÓN */}

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700"
                >
                  <AlertCircle size={18} className="shrink-0" />

                  {error}
                </div>
              )}

              {/* CONFIRMACIÓN */}

              {savedMessage && !dirty && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-medium text-emerald-700">
                  <CheckCircle2 size={18} />
                  Todos los cambios de configuración general fueron guardados
                  correctamente.
                </div>
              )}

              {/* ================================= */}
              {/* ACCIONES DE CONFIGURACIÓN GENERAL */}
              {/* ================================= */}

              <footer className="sticky bottom-0 z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div>
                  <p className="text-xs font-semibold text-slate-700">
                    {dirty
                      ? "Tenés cambios pendientes"
                      : "No hay cambios pendientes"}
                  </p>

                  {updatedAt && (
                    <p className="mt-1 text-[11px] text-slate-400">
                      Última actualización:{" "}
                      {new Date(updatedAt).toLocaleString("es-AR", {
                        dateStyle: "short",
                        timeStyle: "short",
                        timeZone: "America/Argentina/Buenos_Aires",
                      })}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* DESCARTAR */}

                  <button
                    type="button"
                    disabled={globalBusy || !dirty}
                    onClick={() => void handleReset()}
                    className="
                      flex items-center gap-2
                      rounded-lg border border-slate-200
                      px-3 py-2.5 text-xs font-semibold
                      text-slate-600 hover:bg-slate-50
                      disabled:opacity-40
                    "
                  >
                    {resetting ? (
                      <LoaderCircle size={16} className="animate-spin" />
                    ) : (
                      <RotateCcw size={16} />
                    )}
                    Descartar cambios
                  </button>

                  {/* GUARDAR */}

                  <button
                    type="button"
                    disabled={globalBusy || !dirty}
                    onClick={() => void handleSave()}
                    className="
                      flex items-center gap-2
                      rounded-lg bg-blue-600
                      px-4 py-2.5 text-xs
                      font-semibold text-white
                      shadow-sm hover:bg-blue-700
                      disabled:cursor-not-allowed
                      disabled:opacity-50
                    "
                  >
                    {saving || uploading ? (
                      <LoaderCircle size={16} className="animate-spin" />
                    ) : (
                      <Save size={16} />
                    )}

                    {saving
                      ? "Guardando..."
                      : uploading
                        ? "Cargando imagen..."
                        : "Guardar configuración"}
                  </button>
                </div>
              </footer>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
