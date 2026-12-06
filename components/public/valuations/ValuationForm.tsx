"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

import {
  ArrowLeft,
  ArrowRight,
  Check,
  Send,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import type { PublicValuationData } from "@/types/publicValuation";

import { usePublicSettings } from "@/context/PublicSettingsContext";

import {
  valuationPropertySchema,
  valuationFeaturesSchema,
  valuationContactSchema,
  publicValuationSchema,
} from "@/validations/publicValuation";

import {
  sendPublicValuation,
  PublicValuationError,
} from "@/services/publicValuationService";

import {
  INITIAL_VALUATION_DATA,
  VALUATION_STEPS,
  type ValuationFormErrors,
} from "./valuationUtils";

import PropertyStep from "./steps/PropertyStep";
import FeaturesStep from "./steps/FeaturesStep";
import ContactStep from "./steps/ContactStep";
import ValuationSuccess from "./ValuationSuccess";

/* ========================================= */
/* CONFIGURACIÓN                             */
/* ========================================= */

const TOTAL_STEPS: number = VALUATION_STEPS.length;

const PROPERTY_FIELDS = [
  "propertyType",
  "operation",
  "address",
  "city",
  "province",
  "neighborhood",
];

const FEATURES_FIELDS = [
  "surfaceTotal",
  "surfaceCovered",
  "rooms",
  "bedrooms",
  "bathrooms",
  "garages",
  "age",
  "condition",
];

/* ========================================= */
/* OBTENER PASO SEGÚN EL ERROR                */
/* ========================================= */

function getStepFromField(field: string): number {
  if (PROPERTY_FIELDS.includes(field)) {
    return 1;
  }

  if (FEATURES_FIELDS.includes(field)) {
    return 2;
  }

  return 3;
}

/* ========================================= */
/* COMPONENTE                                */
/* ========================================= */

export default function ValuationForm() {
  const settings = usePublicSettings();

  /* ======================================= */
  /* ESTADOS                                 */
  /* ======================================= */

  const [data, setData] = useState<PublicValuationData>(() => ({
    ...INITIAL_VALUATION_DATA,

    city: settings.location.city,

    province: settings.location.province,
  }));

  const [currentStep, setCurrentStep] = useState(1);

  const [maxReachedStep, setMaxReachedStep] = useState(1);

  const [errors, setErrors] = useState<ValuationFormErrors>({});

  const [error, setError] = useState("");

  const [sending, setSending] = useState(false);

  const [submittedName, setSubmittedName] = useState<string | null>(null);

  /* ======================================= */
  /* REFERENCIAS                             */
  /* ======================================= */

  const formRef = useRef<HTMLDivElement>(null);

  const busyRef = useRef(false);

  const submitController = useRef<AbortController | null>(null);

  /* ======================================= */
  /* PROGRESO                                */
  /* ======================================= */

  const progress = (currentStep / TOTAL_STEPS) * 100;

  /* ======================================= */
  /* LIMPIEZA                                */
  /* ======================================= */

  useEffect(() => {
    return () => {
      submitController.current?.abort();
    };
  }, []);

  /* ======================================= */
  /* DESPLAZAR HACIA EL FORMULARIO            */
  /* ======================================= */

  function scrollToForm() {
    formRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  /* ======================================= */
  /* MODIFICAR CAMPO                         */
  /* ======================================= */

  function handleChange<K extends keyof PublicValuationData>(
    field: K,
    value: PublicValuationData[K],
  ) {
    setData((previous) => {
      const next = {
        ...previous,
        [field]: value,
      };

      // Limpiar características que no
      // corresponden cuando se elige terreno.

      if (field === "propertyType" && value === "terreno") {
        next.rooms = 0;

        next.bedrooms = 0;

        next.bathrooms = 0;

        next.garages = 0;

        next.age = 0;

        next.condition = "bueno";
      }

      return next;
    });

    setErrors((previous) => ({
      ...previous,
      [field]: undefined,
    }));

    setError("");
  }

  /* ======================================= */
  /* VALIDAR PASO ACTUAL                     */
  /* ======================================= */

  function validateStep(step: number): boolean {
    const schema =
      step === 1
        ? valuationPropertySchema
        : step === 2
          ? valuationFeaturesSchema
          : valuationContactSchema;

    const validation = schema.safeParse(data);

    if (validation.success) {
      setErrors({});

      setError("");

      return true;
    }

    const fieldErrors: ValuationFormErrors = {};

    for (const issue of validation.error.issues) {
      const field = issue.path[0] as keyof PublicValuationData;

      if (!fieldErrors[field]) {
        fieldErrors[field] = issue.message;
      }
    }

    setErrors(fieldErrors);

    setError("Revisá los campos indicados antes de continuar.");

    return false;
  }

  /* ======================================= */
  /* SIGUIENTE PASO                          */
  /* ======================================= */

  function handleNext() {
    if (busyRef.current) return;

    if (!validateStep(currentStep)) {
      return;
    }

    const nextStep = Math.min(currentStep + 1, TOTAL_STEPS);

    setCurrentStep(nextStep);

    setMaxReachedStep((previous) => Math.max(previous, nextStep));

    scrollToForm();
  }

  /* ======================================= */
  /* PASO ANTERIOR                           */
  /* ======================================= */

  function handlePrevious() {
    if (busyRef.current) return;

    setCurrentStep((previous) => Math.max(1, previous - 1));

    setErrors({});

    setError("");

    scrollToForm();
  }

  /* ======================================= */
  /* NAVEGACIÓN ENTRE PASOS                  */
  /* ======================================= */

  function handleGoToStep(step: number) {
    if (busyRef.current || step === currentStep || step > maxReachedStep) {
      return;
    }

    // Validar todos los pasos anteriores
    // antes de permitir avanzar.

    if (step > currentStep) {
      for (let index = currentStep; index < step; index++) {
        if (!validateStep(index)) {
          setCurrentStep(index);

          scrollToForm();

          return;
        }
      }
    }

    setCurrentStep(step);

    setErrors({});

    setError("");

    scrollToForm();
  }

  /* ======================================= */
  /* ENVIAR SOLICITUD                        */
  /* ======================================= */

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (busyRef.current) return;

    if (currentStep < TOTAL_STEPS) {
      handleNext();

      return;
    }

    setError("");

    setErrors({});

    /* ===================================== */
    /* VALIDACIÓN COMPLETA                   */
    /* ===================================== */

    const validation = publicValuationSchema.safeParse(data);

    if (!validation.success) {
      const fieldErrors: ValuationFormErrors = {};

      let firstInvalidStep: number = TOTAL_STEPS;

      for (const issue of validation.error.issues) {
        const field = issue.path[0] as keyof PublicValuationData;

        if (!fieldErrors[field]) {
          fieldErrors[field] = issue.message;
        }

        firstInvalidStep = Math.min(firstInvalidStep, getStepFromField(field));
      }

      setErrors(fieldErrors);

      setCurrentStep(firstInvalidStep);

      setError("Revisá los datos ingresados antes de enviar la solicitud.");

      scrollToForm();

      return;
    }

    /* ===================================== */
    /* SOLICITUD AL BACKEND                  */
    /* ===================================== */

    const controller = new AbortController();

    submitController.current = controller;

    try {
      busyRef.current = true;

      setSending(true);

      await sendPublicValuation(validation.data, controller.signal);

      if (!controller.signal.aborted) {
        setSubmittedName(validation.data.name);

        scrollToForm();
      }
    } catch (error) {
      if (controller.signal.aborted) {
        return;
      }

      if (error instanceof PublicValuationError) {
        if (error.errors) {
          const fieldErrors: ValuationFormErrors = {};

          let firstInvalidStep: number = TOTAL_STEPS;

          for (const [field, messages] of Object.entries(error.errors)) {
            if (!messages?.length) {
              continue;
            }

            fieldErrors[field as keyof PublicValuationData] = messages[0];

            firstInvalidStep = Math.min(
              firstInvalidStep,
              getStepFromField(field),
            );
          }

          setErrors(fieldErrors);

          setCurrentStep(firstInvalidStep);
        }

        setError(error.message);
      } else {
        setError(
          "No pudimos enviar tu solicitud. Verificá tu conexión e intentá nuevamente.",
        );
      }

      scrollToForm();
    } finally {
      busyRef.current = false;

      if (!controller.signal.aborted) {
        setSending(false);
      }

      submitController.current = null;
    }
  }

  /* ======================================= */
  /* NUEVA SOLICITUD                         */
  /* ======================================= */

  function handleReset() {
    setData({
      ...INITIAL_VALUATION_DATA,

      city: settings.location.city,

      province: settings.location.province,
    });

    setCurrentStep(1);

    setMaxReachedStep(1);

    setErrors({});

    setError("");

    setSubmittedName(null);

    scrollToForm();
  }

  /* ======================================= */
  /* PROPS DE LOS PASOS                      */
  /* ======================================= */

  const stepProps = {
    data,
    errors,
    disabled: sending,
    onChange: handleChange,
  };

  /* ======================================= */
  /* RENDERIZAR PASO                         */
  /* ======================================= */

  function renderStep() {
    switch (currentStep) {
      case 1:
        return <PropertyStep {...stepProps} />;

      case 2:
        return <FeaturesStep {...stepProps} />;

      case 3:
        return <ContactStep {...stepProps} />;

      default:
        return null;
    }
  }

  /* ======================================= */
  /* COMPONENTE VISUAL                       */
  /* ======================================= */

  return (
    <div ref={formRef} className="scroll-mt-28">
      {submittedName !== null ? (
        <ValuationSuccess name={submittedName} onReset={handleReset} />
      ) : (
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          {/* ENCABEZADO DEL FORMULARIO */}

          <div className="border-b border-slate-100 px-5 py-6 sm:px-8">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-brand-primary sm:text-xl">
                Solicitud de tasación
              </h2>

              <span className="shrink-0 rounded-full bg-brand-primary/5 px-3 py-1.5 text-xs font-semibold text-brand-primary">
                Paso {currentStep} de {TOTAL_STEPS}
              </span>
            </div>

            {/* BARRA DE PROGRESO */}

            <div
              role="progressbar"
              aria-label="Progreso de la solicitud"
              aria-valuemin={0}
              aria-valuemax={TOTAL_STEPS}
              aria-valuenow={currentStep}
              className="mt-5 h-1.5 overflow-hidden rounded-full bg-slate-100"
            >
              <div
                className="h-full rounded-full bg-brand-primary transition-all duration-300"
                style={{
                  width: `${progress}%`,
                }}
              />
            </div>

            {/* NAVEGACIÓN DE PASOS */}

            <div className="mt-6 grid grid-cols-3 gap-2">
              {VALUATION_STEPS.map((step) => {
                const active = currentStep === step.id;

                const completed = currentStep > step.id;

                const accessible = step.id <= maxReachedStep;

                return (
                  <button
                    key={step.id}
                    type="button"
                    disabled={sending || !accessible}
                    aria-current={active ? "step" : undefined}
                    onClick={() => handleGoToStep(step.id)}
                    className="flex min-w-0 flex-col items-center gap-2 text-center disabled:cursor-default"
                  >
                    <span
                      className={`
                        flex h-9 w-9 items-center
                        justify-center rounded-full
                        text-sm font-semibold
                        transition-colors
                        ${
                          completed
                            ? "bg-emerald-500 text-white"
                            : active
                              ? "bg-brand-primary text-white"
                              : "bg-slate-100 text-slate-400"
                        }
                      `}
                    >
                      {completed ? <Check size={18} /> : step.id}
                    </span>

                    <span
                      className={`text-xs font-semibold sm:text-sm ${
                        active
                          ? "text-brand-primary"
                          : completed
                            ? "text-emerald-600"
                            : "text-slate-400"
                      }`}
                    >
                      {step.title}
                    </span>

                    <span className="hidden text-xs text-slate-400 md:block">
                      {step.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* FORMULARIO */}

          <form onSubmit={handleSubmit} noValidate>
            <div className="p-5 sm:p-8">
              {renderStep()}

              {/* ERRORES */}

              {error && (
                <div
                  role="alert"
                  className="mt-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                >
                  <AlertCircle size={20} className="shrink-0" />

                  {error}
                </div>
              )}
            </div>

            {/* FOOTER */}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50 px-5 py-5 sm:px-8">
              {currentStep > 1 ? (
                <button
                  type="button"
                  disabled={sending}
                  onClick={handlePrevious}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-50"
                >
                  <ArrowLeft size={17} />
                  Anterior
                </button>
              ) : (
                <span className="text-xs text-slate-400">
                  * Campos obligatorios
                </span>
              )}

              {currentStep < TOTAL_STEPS ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="ml-auto inline-flex items-center justify-center gap-2 rounded-xl bg-brand-primary px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                >
                  Continuar
                  <ArrowRight size={17} />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={sending}
                  className="ml-auto inline-flex items-center justify-center gap-2 rounded-xl bg-brand-primary px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {sending ? (
                    <LoaderCircle size={18} className="animate-spin" />
                  ) : (
                    <Send size={18} />
                  )}

                  {sending ? "Enviando..." : "Solicitar tasación"}
                </button>
              )}
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
