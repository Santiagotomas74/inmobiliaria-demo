"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";

import {
  Image as ImageIcon,
  BookOpen,
  Target,
  Heart,
  BriefcaseBusiness,
  Eye,
  Save,
  RotateCcw,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  ExternalLink,
  Upload,
  Trash2,
} from "lucide-react";

import Link from "next/link";

import { toast } from "sonner";

import type {
  InstitutionalData,
  InstitutionalImage,
} from "@/types/institutional";

import {
  getInstitutional,
  updateInstitutional,
} from "@/services/institutionalService";

import { uploadImage, deleteImage } from "@/services/uploadService";

import { institutionalSchema } from "@/validations/institutional";

import InstitutionalItemsEditor from "./InstitutionalItemsEditor";

import {
  extractInstitutionalData,
  getInstitutionalImages,
  VISIBILITY_OPTIONS,
} from "./institutionalUtils";

/* ========================================= */
/* PESTAÑAS                                  */
/* ========================================= */

const TABS = [
  {
    id: "hero",
    label: "Portada",
    icon: ImageIcon,
  },
  {
    id: "history",
    label: "Historia",
    icon: BookOpen,
  },
  {
    id: "philosophy",
    label: "Misión y visión",
    icon: Target,
  },
  {
    id: "values",
    label: "Valores",
    icon: Heart,
  },
  {
    id: "services",
    label: "Servicios",
    icon: BriefcaseBusiness,
  },
  {
    id: "visibility",
    label: "Visibilidad",
    icon: Eye,
  },
] as const;

type TabId = (typeof TABS)[number]["id"];

/* ========================================= */
/* ESTILOS                                   */
/* ========================================= */

const inputClass = `
  w-full rounded-xl border border-slate-200
  bg-white px-4 py-3 text-sm text-slate-800
  outline-none transition-all
  focus:border-blue-500
  focus:ring-2 focus:ring-blue-500/10
  disabled:bg-slate-100
`;

const labelClass = "mb-2 block text-sm font-medium text-slate-700";

const sectionClass =
  "space-y-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6";

/* ========================================= */
/* COMPONENTE PRINCIPAL                      */
/* ========================================= */

type Props = {
  onDirtyChange?: (dirty: boolean) => void;
  onBusyChange?: (busy: boolean) => void;
};

export default function InstitutionalSettings({
  onDirtyChange,
  onBusyChange,
}: Props) {
  const [activeTab, setActiveTab] = useState<TabId>("hero");

  const [data, setData] = useState<InstitutionalData | null>(null);

  const [originalData, setOriginalData] = useState<InstitutionalData | null>(
    null,
  );

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [uploading, setUploading] = useState(false);

  const [error, setError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);

  const heroInputRef = useRef<HTMLInputElement>(null);

  const historyInputRef = useRef<HTMLInputElement>(null);

  const busyRef = useRef(false);

  /* ========================================= */
  /* CAMBIOS PENDIENTES                        */
  /* ========================================= */

  const isDirty =
    data !== null &&
    originalData !== null &&
    JSON.stringify(data) !== JSON.stringify(originalData);

  const disabled = saving || uploading;
  /* ========================================= */
  /* COMUNICAR ESTADO AL COMPONENTE PADRE       */
  /* ========================================= */

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  useEffect(() => {
    onBusyChange?.(disabled);
  }, [disabled, onBusyChange]);

  /* ========================================= */
  /* CARGAR CONFIGURACIÓN                      */
  /* ========================================= */

  useEffect(() => {
    const controller = new AbortController();

    const timer = window.setTimeout(async () => {
      setLoading(true);

      setError("");

      try {
        const result = await getInstitutional(controller.signal);

        if (controller.signal.aborted) {
          return;
        }

        const values = extractInstitutionalData(result);

        setData(values);

        setOriginalData(structuredClone(values));
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        setError(
          error instanceof Error
            ? error.message
            : "No se pudo cargar la configuración.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 0);

    return () => {
      window.clearTimeout(timer);

      controller.abort();
    };
  }, [refreshKey]);

  /* ========================================= */
  /* AVISO AL SALIR                            */
  /* ========================================= */

  useEffect(() => {
    if (!isDirty && !disabled) {
      return;
    }

    function handleBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();

      event.returnValue = "";
    }

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [isDirty, disabled]);

  /* ========================================= */
  /* ACTUALIZAR SECCIÓN                        */
  /* ========================================= */

  function updateSection<K extends keyof InstitutionalData>(
    section: K,
    values: Partial<InstitutionalData[K]>,
  ) {
    setData((previous) => {
      if (!previous) {
        return previous;
      }

      return {
        ...previous,

        [section]: {
          ...previous[section],
          ...values,
        },
      };
    });
  }

  /* ========================================= */
  /* LIMPIAR IMÁGENES SIN UTILIZAR             */
  /* ========================================= */

  async function cleanupImages(
    previous: InstitutionalData,
    next: InstitutionalData,
  ) {
    const retainedIds = new Set(
      getInstitutionalImages(next).map((image) => image.publicId),
    );

    const obsoleteIds = Array.from(
      new Set(
        getInstitutionalImages(previous)
          .map((image) => image.publicId)
          .filter((id) => !retainedIds.has(id)),
      ),
    );

    const results = await Promise.allSettled(
      obsoleteIds.map((id) => deleteImage(id)),
    );

    if (results.some((result) => result.status === "rejected")) {
      console.warn("Algunas imágenes no pudieron eliminarse.");
    }
  }

  /* ========================================= */
  /* REEMPLAZAR IMAGEN                         */
  /* ========================================= */

  async function replaceImage(
    section: "hero" | "history",
    image: InstitutionalImage,
  ) {
    if (!data || !originalData) {
      return;
    }

    const nextData = {
      ...data,

      [section]: {
        ...data[section],
        image,
      },
    };

    setData(nextData);

    const protectedIds = new Set(
      getInstitutionalImages(originalData).map((item) => item.publicId),
    );

    const retainedIds = new Set(
      getInstitutionalImages(nextData).map((item) => item.publicId),
    );

    const oldImage = data[section].image;

    if (
      oldImage.publicId &&
      !protectedIds.has(oldImage.publicId) &&
      !retainedIds.has(oldImage.publicId)
    ) {
      try {
        await deleteImage(oldImage.publicId);
      } catch (error) {
        console.warn("No se pudo eliminar la imagen anterior:", error);
      }
    }
  }

  /* ========================================= */
  /* SUBIR IMAGEN                              */
  /* ========================================= */

  async function handleImageUpload(
    event: ChangeEvent<HTMLInputElement>,
    section: "hero" | "history",
  ) {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file || busyRef.current) {
      return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Seleccioná una imagen JPG, PNG o WebP.");

      return;
    }

    if (file.size > 4 * 1024 * 1024) {
      toast.error("La imagen no puede superar los 4 MB.");

      return;
    }

    busyRef.current = true;

    setUploading(true);

    const toastId = toast.loading("Subiendo imagen...");

    try {
      const image = await uploadImage(file);

      await replaceImage(section, {
        url: image.url,
        publicId: image.publicId,
      });

      toast.success("Imagen cargada correctamente.", {
        id: toastId,
      });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "No se pudo cargar la imagen.",
        {
          id: toastId,
        },
      );
    } finally {
      busyRef.current = false;

      setUploading(false);
    }
  }

  /* ========================================= */
  /* QUITAR IMAGEN                             */
  /* ========================================= */

  async function handleRemoveImage(section: "hero" | "history") {
    if (busyRef.current) {
      return;
    }

    busyRef.current = true;

    setUploading(true);

    try {
      await replaceImage(section, {
        url: "",
        publicId: "",
      });
    } finally {
      busyRef.current = false;

      setUploading(false);
    }
  }

  /* ========================================= */
  /* GUARDAR                                   */
  /* ========================================= */

  async function handleSave() {
    if (!data || !originalData || busyRef.current || !isDirty) {
      return;
    }

    const validation = institutionalSchema.safeParse(data);

    if (!validation.success) {
      const issue = validation.error.issues[0];

      const section = issue?.path[0];

      if (TABS.some((tab) => tab.id === section)) {
        setActiveTab(section as TabId);
      }

      toast.error(issue?.message || "Revisá los datos ingresados.");

      return;
    }

    busyRef.current = true;

    setSaving(true);

    const toastId = toast.loading("Guardando contenido institucional...");

    try {
      const result = await updateInstitutional(validation.data);

      const updated = extractInstitutionalData(result);

      const previous = originalData;

      setData(updated);

      setOriginalData(structuredClone(updated));

      await cleanupImages(previous, updated);

      toast.success("Contenido institucional actualizado.", {
        id: toastId,
      });
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "No se pudieron guardar los cambios.",
        {
          id: toastId,
        },
      );
    } finally {
      busyRef.current = false;

      setSaving(false);
    }
  }

  /* ========================================= */
  /* DESCARTAR CAMBIOS                         */
  /* ========================================= */

  async function handleDiscard() {
    if (!data || !originalData || busyRef.current || !isDirty) {
      return;
    }

    const confirmed = window.confirm(
      "¿Querés descartar todos los cambios institucionales sin guardar?",
    );

    if (!confirmed) {
      return;
    }

    busyRef.current = true;

    setSaving(true);

    try {
      await cleanupImages(data, originalData);

      setData(structuredClone(originalData));

      toast.success("Cambios descartados.");
    } finally {
      busyRef.current = false;

      setSaving(false);
    }
  }

  /* ========================================= */
  /* RENDERIZAR CARGADOR DE IMÁGENES           */
  /* ========================================= */

  function renderImageUploader(section: "hero" | "history") {
    if (!data) {
      return null;
    }

    const image = data[section].image;

    const inputRef = section === "hero" ? heroInputRef : historyInputRef;

    return (
      <div className="space-y-3">
        <label className={labelClass}>
          {section === "hero" ? "Imagen de portada" : "Imagen institucional"}
        </label>

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={disabled}
          className="hidden"
          onChange={(event) => handleImageUpload(event, section)}
        />

        {image.url ? (
          <div className="relative overflow-hidden rounded-2xl border border-slate-200">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image.url}
              alt="Imagen institucional"
              className="h-56 w-full object-cover sm:h-72"
            />

            <div className="absolute right-3 top-3 flex gap-2">
              <button
                type="button"
                disabled={disabled}
                onClick={() => inputRef.current?.click()}
                className="rounded-lg bg-white p-2.5 text-slate-700 shadow-md hover:bg-slate-100 disabled:opacity-50"
                title="Reemplazar imagen"
                aria-label="Reemplazar imagen"
              >
                <Upload className="h-4 w-4" />
              </button>

              <button
                type="button"
                disabled={disabled}
                onClick={() => handleRemoveImage(section)}
                className="rounded-lg bg-white p-2.5 text-red-600 shadow-md hover:bg-red-50 disabled:opacity-50"
                title="Eliminar imagen"
                aria-label="Eliminar imagen"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
            className="
              flex min-h-48 w-full flex-col
              items-center justify-center gap-3
              rounded-2xl border-2 border-dashed
              border-slate-300 bg-slate-50 p-6
              transition-colors
              hover:border-blue-400 hover:bg-blue-50
              disabled:opacity-50
            "
          >
            <div className="rounded-xl bg-white p-3 shadow-sm">
              {uploading ? (
                <LoaderCircle className="h-7 w-7 animate-spin text-blue-600" />
              ) : (
                <ImageIcon className="h-7 w-7 text-slate-400" />
              )}
            </div>

            <span className="text-sm font-semibold text-slate-700">
              {uploading ? "Subiendo imagen..." : "Seleccionar imagen"}
            </span>

            <span className="text-xs text-slate-500">
              JPG, PNG o WebP · Máximo 4 MB
            </span>
          </button>
        )}
      </div>
    );
  }

  /* ========================================= */
  /* LOADING                                   */
  /* ========================================= */

  if (loading) {
    return (
      <div className="flex min-h-72 items-center justify-center rounded-2xl border border-slate-200 bg-white">
        <div className="flex flex-col items-center gap-3">
          <LoaderCircle className="h-8 w-8 animate-spin text-blue-600" />

          <p className="text-sm text-slate-500">
            Cargando contenido institucional...
          </p>
        </div>
      </div>
    );
  }

  /* ========================================= */
  /* ERROR                                     */
  /* ========================================= */

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-red-200 bg-white p-10 text-center">
        <AlertCircle className="mx-auto h-10 w-10 text-red-500" />

        <h3 className="mt-4 font-semibold text-slate-900">
          No se pudo cargar la configuración
        </h3>

        <p className="mt-2 text-sm text-slate-500">{error}</p>

        <button
          type="button"
          onClick={() => setRefreshKey((previous) => previous + 1)}
          className="mx-auto mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white"
        >
          <RefreshCw className="h-4 w-4" />
          Reintentar
        </button>
      </div>
    );
  }

  /* ========================================= */
  /* RENDER PRINCIPAL                          */
  /* ========================================= */

  return (
    <div className="space-y-5">
      {/* ENCABEZADO */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Contenido institucional
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Personalizá la página Nosotros de tu inmobiliaria.
          </p>
        </div>

        <Link
          href="/nosotros"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <ExternalLink className="h-4 w-4" />
          Ver página pública
        </Link>
      </div>

      {/* PESTAÑAS */}

      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-2">
        {TABS.map((tab) => {
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              type="button"
              disabled={disabled}
              onClick={() => setActiveTab(tab.id)}
              className={`
                inline-flex items-center gap-2
                rounded-xl px-4 py-2.5
                text-sm font-medium transition-colors
                ${
                  activeTab === tab.id
                    ? "bg-blue-600 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }
                disabled:opacity-50
              `}
            >
              <Icon className="h-4 w-4" />

              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ===================================== */}
      {/* PORTADA                               */}
      {/* ===================================== */}

      {activeTab === "hero" && (
        <section className={sectionClass}>
          <div>
            <h3 className="text-lg font-semibold text-slate-900">
              Presentación institucional
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Configurá la primera sección de la página Nosotros.
            </p>
          </div>

          <div>
            <label className={labelClass}>Título principal</label>

            <input
              value={data.hero.title}
              disabled={disabled}
              maxLength={150}
              onChange={(event) =>
                updateSection("hero", {
                  title: event.target.value,
                })
              }
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Subtítulo</label>

            <textarea
              rows={3}
              value={data.hero.subtitle}
              disabled={disabled}
              maxLength={500}
              onChange={(event) =>
                updateSection("hero", {
                  subtitle: event.target.value,
                })
              }
              className={inputClass}
            />
          </div>

          {renderImageUploader("hero")}

          {/* PREVIEW */}

          <div>
            <p className="mb-3 text-sm font-medium text-slate-700">
              Vista previa
            </p>

            <div className="relative flex min-h-64 items-center justify-center overflow-hidden rounded-2xl bg-slate-900 p-8 text-center">
              {data.hero.image.url && (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={data.hero.image.url}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover"
                  />

                  <div className="absolute inset-0 bg-slate-950/65" />
                </>
              )}

              <div className="relative z-10 max-w-xl">
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-300">
                  Sobre nosotros
                </p>

                <h3 className="mt-3 break-words text-3xl font-bold text-white">
                  {data.hero.title || "Título institucional"}
                </h3>

                <p className="mt-4 break-words text-sm leading-relaxed text-slate-200">
                  {data.hero.subtitle}
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ===================================== */}
      {/* HISTORIA                              */}
      {/* ===================================== */}

      {activeTab === "history" && (
        <section className={sectionClass}>
          <div>
            <h3 className="text-lg font-semibold text-slate-900">
              Historia de la inmobiliaria
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Contá quiénes son y cómo trabajan.
            </p>
          </div>

          <div>
            <label className={labelClass}>Título</label>

            <input
              value={data.history.title}
              disabled={disabled}
              maxLength={150}
              onChange={(event) =>
                updateSection("history", {
                  title: event.target.value,
                })
              }
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Descripción institucional</label>

            <textarea
              rows={10}
              value={data.history.description}
              disabled={disabled}
              maxLength={15000}
              onChange={(event) =>
                updateSection("history", {
                  description: event.target.value,
                })
              }
              className={`${inputClass} resize-y`}
            />

            <p className="mt-1 text-right text-xs text-slate-400">
              {data.history.description.length}/15000
            </p>
          </div>

          {renderImageUploader("history")}
        </section>
      )}

      {/* ===================================== */}
      {/* MISIÓN Y VISIÓN                       */}
      {/* ===================================== */}

      {activeTab === "philosophy" && (
        <div className="grid gap-5 xl:grid-cols-2">
          {(
            [
              {
                titleKey: "missionTitle",
                descriptionKey: "missionDescription",
                label: "Misión",
                icon: Target,
              },
              {
                titleKey: "visionTitle",
                descriptionKey: "visionDescription",
                label: "Visión",
                icon: Eye,
              },
            ] as const
          ).map((item) => {
            const Icon = item.icon;

            return (
              <section key={item.titleKey} className={sectionClass}>
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                    <Icon className="h-5 w-5" />
                  </div>

                  <h3 className="text-lg font-semibold text-slate-900">
                    {item.label}
                  </h3>
                </div>

                <div>
                  <label className={labelClass}>Título</label>

                  <input
                    value={data.philosophy[item.titleKey]}
                    disabled={disabled}
                    maxLength={150}
                    onChange={(event) =>
                      updateSection("philosophy", {
                        [item.titleKey]: event.target.value,
                      })
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Descripción</label>

                  <textarea
                    rows={7}
                    value={data.philosophy[item.descriptionKey]}
                    disabled={disabled}
                    maxLength={5000}
                    onChange={(event) =>
                      updateSection("philosophy", {
                        [item.descriptionKey]: event.target.value,
                      })
                    }
                    className={`${inputClass} resize-y`}
                  />
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* ===================================== */}
      {/* VALORES                               */}
      {/* ===================================== */}

      {activeTab === "values" && (
        <InstitutionalItemsEditor
          type="values"
          items={data.values}
          disabled={disabled}
          onChange={(values) =>
            setData((previous) =>
              previous ? { ...previous, values } : previous,
            )
          }
        />
      )}

      {/* ===================================== */}
      {/* SERVICIOS                             */}
      {/* ===================================== */}

      {activeTab === "services" && (
        <InstitutionalItemsEditor
          type="services"
          items={data.services}
          disabled={disabled}
          onChange={(services) =>
            setData((previous) =>
              previous ? { ...previous, services } : previous,
            )
          }
        />
      )}

      {/* ===================================== */}
      {/* VISIBILIDAD                           */}
      {/* ===================================== */}

      {activeTab === "visibility" && (
        <section className={sectionClass}>
          <div>
            <h3 className="text-lg font-semibold text-slate-900">
              Visibilidad de las secciones
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Elegí qué contenido mostrar en la página pública.
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {VISIBILITY_OPTIONS.map((option) => (
              <div
                key={option.key}
                className="flex items-center justify-between gap-5 py-5"
              >
                <div>
                  <p className="font-medium text-slate-800">{option.label}</p>

                  <p className="mt-1 text-sm text-slate-500">
                    {option.description}
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-label={option.label}
                  aria-checked={data.visibility[option.key]}
                  disabled={disabled}
                  onClick={() =>
                    updateSection("visibility", {
                      [option.key]: !data.visibility[option.key],
                    })
                  }
                  className={`
                    relative h-6 w-11 shrink-0
                    rounded-full transition-colors
                    ${
                      data.visibility[option.key]
                        ? "bg-blue-600"
                        : "bg-slate-300"
                    }
                    disabled:opacity-50
                  `}
                >
                  <span
                    className={`
                      absolute left-0.5 top-0.5
                      h-5 w-5 rounded-full
                      bg-white shadow-sm
                      transition-transform
                      ${
                        data.visibility[option.key]
                          ? "translate-x-5"
                          : "translate-x-0"
                      }
                    `}
                  />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ===================================== */}
      {/* BARRA DE GUARDADO                     */}
      {/* ===================================== */}

      <div className="sticky bottom-0 z-20 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-lg backdrop-blur">
        <div className="flex items-center gap-2">
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              isDirty ? "bg-amber-500" : "bg-emerald-500"
            }`}
          />

          <span className="text-sm text-slate-600">
            {isDirty
              ? "Tenés cambios sin guardar"
              : "Todos los cambios guardados"}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={disabled || !isDirty}
            onClick={handleDiscard}
            className="
              inline-flex items-center gap-2
              rounded-xl border border-slate-200
              px-4 py-2.5 text-sm font-medium
              text-slate-700 hover:bg-slate-50
              disabled:opacity-40
            "
          >
            <RotateCcw className="h-4 w-4" />
            Descartar
          </button>

          <button
            type="button"
            disabled={disabled || !isDirty}
            onClick={handleSave}
            className="
              inline-flex items-center gap-2
              rounded-xl bg-blue-600 px-5 py-2.5
              text-sm font-semibold text-white
              hover:bg-blue-700
              disabled:opacity-40
            "
          >
            {saving ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}

            {saving ? "Guardando..." : "Guardar cambios"}
          </button>
        </div>
      </div>
    </div>
  );
}
