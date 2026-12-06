"use client";

import { useEffect, useRef, useState } from "react";

import { deleteVideo } from "@/services/videoService";
import { useRouter } from "next/navigation";

import {
  ArrowLeft,
  ArrowRight,
  Check,
  FileText,
  DollarSign,
  MapPin,
  House,
  ListChecks,
  Images,
  Eye,
  Save,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import { toast } from "sonner";

import GeneralStep from "./form/GeneralStep";
import PriceStep from "./form/PriceStep";
import LocationStep from "./form/LocationStep";
import FeaturesStep from "./form/FeaturesStep";
import AmenitiesStep from "./form/AmenitiesStep";
import MultimediaStep from "./form/MultimediaStep";
import PublishStep from "./form/PublishStep";

import { INITIAL_FORM_DATA, type PropertyFormData } from "./form/formTypes";

import { createProperty, updateProperty } from "@/services/propertyService";

import type { Property } from "@/types/property";

import { deleteImage } from "@/services/uploadService";

import type { CreatePropertyInput } from "@/validations/property";

const STEPS = [
  {
    title: "Información general",
    shortTitle: "Información",
    description: "Datos principales de la propiedad.",
    icon: FileText,
  },
  {
    title: "Precio y operación",
    shortTitle: "Precio",
    description: "Definí el valor comercial de la propiedad.",
    icon: DollarSign,
  },
  {
    title: "Dirección y ubicación",
    shortTitle: "Ubicación",
    description: "Seleccioná la ubicación real y pública.",
    icon: MapPin,
  },
  {
    title: "Características",
    shortTitle: "Características",
    description: "Completá las dimensiones y distribución.",
    icon: House,
  },
  {
    title: "Comodidades y servicios",
    shortTitle: "Comodidades",
    description: "Agregá los servicios y beneficios disponibles.",
    icon: ListChecks,
  },
  {
    title: "Fotografías y multimedia",
    shortTitle: "Multimedia",
    description: "Incorporá fotografías y contenido multimedia.",
    icon: Images,
  },
  {
    title: "Vista previa y publicación",
    shortTitle: "Publicación",
    description: "Revisá los datos antes de guardar.",
    icon: Eye,
  },
];

/* ========================================= */
/* VALIDAR ENLACES                           */
/* ========================================= */

function isValidUrl(value: string) {
  if (!value.trim()) return true;

  try {
    const url = new URL(value);

    return ["https:", "http:"].includes(url.protocol);
  } catch {
    return false;
  }
}

/* ========================================= */
/* VALIDAR CADA PASO                         */
/* ========================================= */

function validateStep(step: number, data: PropertyFormData): string | null {
  switch (step) {
    case 0:
      if (data.title.trim().length < 5) {
        return "El título debe tener al menos 5 caracteres";
      }

      if (data.description.trim().length < 10) {
        return "Ingresá una descripción de al menos 10 caracteres";
      }

      if (!data.type || !data.operation) {
        return "Seleccioná el tipo de propiedad y operación";
      }

      break;

    case 1:
      if (
        !data.priceOnRequest &&
        (!Number.isFinite(data.price) || data.price <= 0)
      ) {
        return "Ingresá un precio mayor a cero";
      }

      if (!Number.isFinite(data.expenses) || data.expenses < 0) {
        return "Las expensas no pueden ser negativas";
      }

      break;

    case 2:
      if (!data.address.trim()) {
        return "Ingresá la dirección de la propiedad";
      }

      if (!data.city.trim()) {
        return "Ingresá la localidad";
      }

      if (!data.province.trim()) {
        return "Ingresá la provincia";
      }

      if (!data.coordinates) {
        return "Seleccioná la ubicación real en el mapa";
      }

      if (!data.showExactLocation) {
        if (!data.publicCoordinates) {
          return "Seleccioná una ubicación pública aproximada";
        }

        const distance = Math.hypot(
          data.coordinates.lat - data.publicCoordinates.lat,

          data.coordinates.lng - data.publicCoordinates.lng,
        );

        if (distance < 0.001) {
          return "Seleccioná un punto público más alejado de la ubicación real";
        }
      }

      break;

    case 3: {
      const numericFields = [
        data.rooms,
        data.bedrooms,
        data.bathrooms,
        data.garages,
        data.surfaceTotal,
        data.surfaceCovered,
        data.surfaceUncovered,
        data.age,
        data.floors,
      ];

      if (numericFields.some((value) => !Number.isFinite(value) || value < 0)) {
        return "Las características deben ser números válidos y positivos o cero";
      }

      if (
        [
          data.rooms,
          data.bedrooms,
          data.bathrooms,
          data.garages,
          data.age,
          data.floors,
        ].some((value) => !Number.isInteger(value))
      ) {
        return "Las cantidades deben ser números enteros";
      }

      if (data.surfaceTotal > 0 && data.surfaceCovered > data.surfaceTotal) {
        return "La superficie cubierta no puede superar la superficie total declarada";
      }

      if (data.surfaceTotal > 0 && data.surfaceUncovered > data.surfaceTotal) {
        return "La superficie descubierta no puede superar la superficie total declarada";
      }

      break;
    }

    case 5:
      if (!isValidUrl(data.videoUrl)) {
        return "El enlace del video no es válido";
      }

      if (!isValidUrl(data.virtualTourUrl)) {
        return "El enlace del recorrido virtual no es válido";
      }

      if (
        data.images.length > 0 &&
        !data.images.some((image) => image.url === data.mainImage)
      ) {
        return "Seleccioná una imagen de portada";
      }

      break;
  }

  return null;
}
type PropertyFormProps =
  | {
      mode?: "create";
      initialData?: never;
    }
  | {
      mode: "edit";
      initialData: Property;
    };

function propertyToFormData(property: Property): PropertyFormData {
  return {
    ...structuredClone(INITIAL_FORM_DATA),

    title: property.title,
    description: property.description,

    type: property.type,
    operation: property.operation,

    price: property.price,
    currency: property.currency,
    expenses: property.expenses ?? 0,
    priceOnRequest: property.priceOnRequest,

    address: property.address,
    city: property.city,
    province: property.province,
    neighborhood: property.neighborhood ?? "",
    postalCode: property.postalCode ?? "",

    coordinates: property.location
      ? {
          lat: property.location.coordinates[1],
          lng: property.location.coordinates[0],
        }
      : null,

    publicCoordinates: property.publicLocation
      ? {
          lat: property.publicLocation.coordinates[1],
          lng: property.publicLocation.coordinates[0],
        }
      : null,

    showExactLocation: property.showExactLocation,

    rooms: property.rooms ?? 0,
    bedrooms: property.bedrooms ?? 0,
    bathrooms: property.bathrooms ?? 0,
    garages: property.garages ?? 0,

    surfaceTotal: property.surfaceTotal ?? 0,
    surfaceCovered: property.surfaceCovered ?? 0,
    surfaceUncovered: property.surfaceUncovered ?? 0,

    age: property.age ?? 0,
    floors: property.floors ?? 0,
    condition: property.condition,

    amenities: [...(property.amenities ?? [])],
    services: [...(property.services ?? [])],

    images: structuredClone(property.images ?? []),

    mainImage: property.mainImage ?? "",

    videoUrl: property.videoUrl ?? "",
    videoPublicId: property.videoPublicId ?? "",
    virtualTourUrl: property.virtualTourUrl ?? "",

    status: property.status,
    featured: property.featured,
    active: property.active,
  };
}
/* ========================================= */
/* COMPONENTE PRINCIPAL                      */
/* ========================================= */

export default function PropertyForm(props: PropertyFormProps) {
  const router = useRouter();

  const isEditing = props.mode === "edit";

  const initialProperty = props.mode === "edit" ? props.initialData : undefined;

  const contentRef = useRef<HTMLDivElement>(null);

  const savedRef = useRef(false);

  const originalPropertyRef = useRef(initialProperty);

  const [data, setData] = useState<PropertyFormData>(() =>
    initialProperty
      ? propertyToFormData(initialProperty)
      : structuredClone(INITIAL_FORM_DATA),
  );

  const [currentStep, setCurrentStep] = useState(0);

  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  const [saving, setSaving] = useState(false);

  const [uploading, setUploading] = useState(false);

  const [cancelling, setCancelling] = useState(false);

  const [error, setError] = useState("");

  const [dirty, setDirty] = useState(false);

  const busy = saving || uploading || cancelling;

  const step = STEPS[currentStep];

  const isLastStep = currentStep === STEPS.length - 1;

  const originalImageIds = (initialProperty?.images ?? [])
    .map((image) => image.publicId)
    .filter(Boolean);

  const originalVideoId = initialProperty?.videoPublicId ?? "";

  /* ========================================= */
  /* PREVENIR PÉRDIDA ACCIDENTAL                */
  /* ========================================= */

  useEffect(() => {
    function handleBeforeUnload(event: BeforeUnloadEvent) {
      if (dirty && !savedRef.current) {
        event.preventDefault();

        event.returnValue = "";
      }
    }

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [dirty]);

  /* ========================================= */
  /* ACTUALIZAR DATOS                          */
  /* ========================================= */

  function handleChange(values: Partial<PropertyFormData>) {
    setData((previous) => ({
      ...previous,
      ...values,
    }));
    savedRef.current = false;
    setDirty(true);

    setError("");
  }

  /* ========================================= */
  /* NAVEGACIÓN                                */
  /* ========================================= */

  function scrollToContent() {
    contentRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  function handleNext() {
    if (busy) return;

    const validation = validateStep(currentStep, data);

    if (validation) {
      setError(validation);

      toast.error(validation);

      return;
    }

    setCompletedSteps((previous) => [...new Set([...previous, currentStep])]);

    setError("");

    setCurrentStep((previous) => Math.min(previous + 1, STEPS.length - 1));

    scrollToContent();
  }

  function handlePrevious() {
    if (busy) return;

    setError("");

    setCurrentStep((previous) => Math.max(previous - 1, 0));

    scrollToContent();
  }

  function goToStep(index: number) {
    if (busy) return;

    if (isEditing || index <= currentStep || completedSteps.includes(index)) {
      setError("");

      setCurrentStep(index);

      scrollToContent();
    }
  }

  /* ========================================= */
  /* CANCELAR FORMULARIO                       */
  /* ========================================= */
  function resetForm() {
    setData(structuredClone(INITIAL_FORM_DATA));

    setCurrentStep(0);

    setCompletedSteps([]);

    setError("");

    setDirty(false);

    setUploading(false);
  }

  async function handleCancel() {
    if (busy) return;

    if (dirty) {
      const confirmed = window.confirm(
        isEditing
          ? "¿Querés cancelar la edición? Se perderán los cambios realizados."
          : "¿Querés cancelar la creación de la propiedad? Se perderán los datos ingresados.",
      );

      if (!confirmed) return;
    }

    try {
      setCancelling(true);

      const original = originalPropertyRef.current;

      const originalIds = new Set(
        (original?.images ?? []).map((image) => image.publicId),
      );

      /* ELIMINAR SOLAMENTE FOTOGRAFÍAS NUEVAS */

      const cleanupTasks: Promise<void>[] = data.images
        .filter((image) => image.publicId && !originalIds.has(image.publicId))
        .map((image) => deleteImage(image.publicId));

      /* ELIMINAR SOLAMENTE EL VIDEO NUEVO */

      if (
        data.videoPublicId &&
        data.videoPublicId !== original?.videoPublicId
      ) {
        cleanupTasks.push(deleteVideo(data.videoPublicId));
      }

      const results = await Promise.allSettled(cleanupTasks);

      const failed = results.some((result) => result.status === "rejected");

      if (failed) {
        toast.warning(
          "Algunos archivos multimedia no pudieron eliminarse de Cloudinary",
        );
      }

      savedRef.current = true;

      resetForm();

      router.replace("/admin/propiedades");

      router.refresh();
    } finally {
      setCancelling(false);
    }
  }

  /* ========================================= */
  /* GUARDAR PROPIEDAD                         */
  /* ========================================= */

  async function handleSubmit() {
    if (busy) return;

    // Volver a validar todos los pasos.

    for (let index = 0; index < STEPS.length; index++) {
      const validation = validateStep(index, data);

      if (validation) {
        setCurrentStep(index);

        setError(validation);

        toast.error(validation);

        return;
      }
    }

    if (!data.coordinates) return;

    try {
      setSaving(true);

      setError("");

      const payload: CreatePropertyInput = {
        title: data.title.trim(),
        description: data.description.trim(),

        type: data.type,
        operation: data.operation,

        price: data.priceOnRequest ? 0 : data.price,
        currency: data.currency,
        expenses: data.expenses,
        priceOnRequest: data.priceOnRequest,

        address: data.address.trim(),
        city: data.city.trim(),
        province: data.province.trim(),
        neighborhood: data.neighborhood.trim(),
        postalCode: data.postalCode.trim(),

        location: {
          type: "Point",

          coordinates: [data.coordinates.lng, data.coordinates.lat],
        },

        publicLocation:
          !data.showExactLocation && data.publicCoordinates
            ? {
                type: "Point",
                coordinates: [
                  data.publicCoordinates.lng,
                  data.publicCoordinates.lat,
                ],
              }
            : null,

        showExactLocation: data.showExactLocation,

        rooms: data.rooms,
        bedrooms: data.bedrooms,
        bathrooms: data.bathrooms,
        garages: data.garages,

        surfaceTotal: data.surfaceTotal,
        surfaceCovered: data.surfaceCovered,
        surfaceUncovered: data.surfaceUncovered,

        age: data.age,
        floors: data.floors,
        condition: data.condition,

        amenities: data.amenities,
        services: data.services,

        images: data.images,

        mainImage: data.mainImage,

        videoUrl: data.videoUrl.trim(),

        videoPublicId: data.videoPublicId,

        virtualTourUrl: data.virtualTourUrl.trim(),

        status: data.status,
        featured: data.featured,
        active: data.active,
      };

      /* ========================================= */
      /* CREAR O ACTUALIZAR PROPIEDAD               */
      /* ========================================= */

      if (isEditing && initialProperty) {
        await updateProperty(initialProperty._id, payload);
      } else {
        await createProperty(payload);
      }

      /* MARCAR COMO GUARDADA */

      savedRef.current = true;

      setDirty(false);

      /* ========================================= */
      /* LIMPIAR ARCHIVOS MULTIMEDIA REEMPLAZADOS   */
      /* ========================================= */

      if (isEditing) {
        const original = originalPropertyRef.current;

        const currentImageIds = new Set(
          data.images.map((image) => image.publicId),
        );

        const cleanupTasks: Promise<void>[] = (original?.images ?? [])
          .filter(
            (image) => image.publicId && !currentImageIds.has(image.publicId),
          )
          .map((image) => deleteImage(image.publicId));

        if (
          original?.videoPublicId &&
          original.videoPublicId !== data.videoPublicId
        ) {
          cleanupTasks.push(deleteVideo(original.videoPublicId));
        }

        const results = await Promise.allSettled(cleanupTasks);

        if (results.some((result) => result.status === "rejected")) {
          toast.warning(
            "Los cambios se guardaron, pero algunos archivos anteriores no pudieron eliminarse",
          );
        }
      }

      /* REINICIAR FORMULARIO */

      resetForm();

      /* NOTIFICACIÓN */

      toast.success(
        isEditing
          ? "Propiedad actualizada correctamente"
          : "Propiedad creada correctamente",
      );

      /* REDIRECCIÓN */

      router.replace("/admin/propiedades");

      router.refresh();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : isEditing
            ? "No se pudo actualizar la propiedad"
            : "No se pudo crear la propiedad";
      setError(message);

      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  /* ========================================= */
  /* RENDERIZAR PASO                           */
  /* ========================================= */

  function renderStep() {
    const props = {
      data,
      onChange: handleChange,
    };

    switch (currentStep) {
      case 0:
        return <GeneralStep {...props} />;

      case 1:
        return <PriceStep {...props} />;

      case 2:
        return <LocationStep {...props} />;

      case 3:
        return <FeaturesStep {...props} />;

      case 4:
        return <AmenitiesStep {...props} />;

      case 5:
        return (
          <MultimediaStep
            {...props}
            onBusyChange={setUploading}
            protectedImageIds={originalImageIds}
            protectedVideoId={originalVideoId}
          />
        );
      case 6:
        return <PublishStep {...props} />;

      default:
        return null;
    }
  }

  return (
    <div className="space-y-5">
      {/* ========================================= */}
      {/* PROGRESO                                  */}
      {/* ========================================= */}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Progreso del formulario
            </p>

            <p className="mt-1 text-sm font-semibold text-slate-800">
              Paso {currentStep + 1} de {STEPS.length}
            </p>
          </div>

          <span className="text-sm font-bold text-blue-600">
            {Math.round(((currentStep + 1) / STEPS.length) * 100)}%
          </span>
        </div>

        <div className="h-1.5 bg-slate-100">
          <div
            className="h-full bg-blue-600 transition-all duration-300"
            style={{
              width: `${((currentStep + 1) / STEPS.length) * 100}%`,
            }}
          />
        </div>

        {/* STEPPER */}

        <div className="overflow-x-auto p-4 sm:p-5">
          <div className="grid min-w-[660px] grid-cols-7 gap-2">
            {STEPS.map((item, index) => {
              const Icon = item.icon;

              const active = currentStep === index;

              const completed = completedSteps.includes(index);

              const accessible = isEditing || index <= currentStep || completed;

              return (
                <button
                  key={item.title}
                  type="button"
                  disabled={!accessible || busy}
                  aria-current={active ? "step" : undefined}
                  onClick={() => goToStep(index)}
                  className="flex flex-col items-center gap-2 disabled:cursor-not-allowed"
                >
                  <div
                    className={`
                      flex h-10 w-10 items-center
                      justify-center rounded-xl
                      border transition-colors
                      ${
                        active
                          ? "border-blue-600 bg-blue-600 text-white shadow-sm"
                          : completed
                            ? "border-emerald-200 bg-emerald-50 text-emerald-600"
                            : "border-slate-200 bg-slate-50 text-slate-400"
                      }
                    `}
                  >
                    {completed && !active ? (
                      <Check size={19} />
                    ) : (
                      <Icon size={19} />
                    )}
                  </div>

                  <span
                    className={`
                      text-center text-[11px] font-medium
                      ${active ? "text-blue-600" : "text-slate-500"}
                    `}
                  >
                    {item.shortTitle}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ========================================= */}
      {/* CONTENIDO DEL FORMULARIO                  */}
      {/* ========================================= */}

      <div
        ref={contentRef}
        className="scroll-mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
      >
        <div className="flex items-center gap-3 border-b border-slate-100 p-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <step.icon size={22} />
          </div>

          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {step.title}
            </h2>

            <p className="mt-1 text-xs text-slate-500">{step.description}</p>
          </div>
        </div>

        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();

            if (isLastStep) {
              void handleSubmit();
            } else {
              handleNext();
            }
          }}
        >
          <fieldset
            disabled={saving || cancelling}
            className="min-w-0 p-5 sm:p-6"
          >
            {renderStep()}
          </fieldset>

          {/* ERRORES */}

          {error && (
            <div
              role="alert"
              className="mx-5 mb-5 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              <AlertCircle size={18} className="mt-0.5 shrink-0" />

              {error}
            </div>
          )}

          {/* NAVEGACIÓN */}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/70 p-4 sm:px-6">
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                void handleCancel();
              }}
              className="text-xs font-medium text-slate-500 hover:text-red-600 disabled:opacity-50"
            >
              {cancelling ? "Cancelando..." : "Cancelar"}
            </button>

            <div className="flex items-center gap-3">
              {currentStep > 0 && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={handlePrevious}
                  className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                >
                  <ArrowLeft size={16} />
                  Anterior
                </button>
              )}

              {isEditing && !isLastStep && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    void handleSubmit();
                  }}
                  className="flex h-10 items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-100 disabled:opacity-50"
                >
                  {saving ? (
                    <LoaderCircle size={17} className="animate-spin" />
                  ) : (
                    <Save size={17} />
                  )}

                  {saving ? "Guardando..." : "Guardar cambios"}
                </button>
              )}

              <button
                type="submit"
                disabled={busy}
                className="flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-5 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <LoaderCircle size={17} className="animate-spin" />
                    Guardando...
                  </>
                ) : isLastStep ? (
                  <>
                    <Save size={17} />

                    {isEditing ? "Guardar cambios" : "Guardar propiedad"}
                  </>
                ) : (
                  <>
                    Siguiente
                    <ArrowRight size={17} />
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>

      <p className="text-center text-[11px] text-slate-400">
        Los campos marcados con * son obligatorios.
      </p>
    </div>
  );
}
