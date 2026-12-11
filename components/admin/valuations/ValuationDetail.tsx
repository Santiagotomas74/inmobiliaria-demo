"use client";

import { useState, type FormEvent } from "react";

import {
  X,
  UserRound,
  Mail,
  Phone,
  MessageCircle,
  MapPin,
  CalendarDays,
  ClipboardList,
  House,
  Calculator,
  Save,
  Trash2,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  Info,
} from "lucide-react";

import { toast } from "sonner";

import { updateValuation, deleteValuation } from "@/services/valuationService";

import { createValuationSchema } from "@/validations/valuation";

import type {
  Valuation,
  ValuationData,
  ValuationStatus,
} from "@/types/valuation";

import type { PropertyCurrency } from "@/types/property";

import ValuationFields from "./ValuationFields";

import {
  VALUATION_STATUS_LABELS,
  VALUATION_STATUS_STYLES,
  PROPERTY_TYPE_LABELS,
  VALUATION_OPERATION_LABELS,
  formatEstimatedValue,
  formatContactDate,
  toLocalDateTime,
  getWhatsAppUrl,
  inputClass,
  labelClass,
  textareaClass,
} from "./valuationUtils";

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

type Props = {
  valuation: Valuation;

  onClose: () => void;

  onUpdated: (valuation: Valuation) => void;

  onDeleted: () => void;
};

type Tab = "property" | "management" | "valuation";

/* ========================================= */
/* PESTAÑAS                                  */
/* ========================================= */

const TABS = [
  {
    id: "property" as const,
    label: "Inmueble",
    icon: House,
  },
  {
    id: "management" as const,
    label: "Gestión",
    icon: ClipboardList,
  },
  {
    id: "valuation" as const,
    label: "Tasación",
    icon: Calculator,
  },
];

/* ========================================= */
/* COMPONENTE PRINCIPAL                      */
/* ========================================= */

export default function ValuationDetail({
  valuation,
  onClose,
  onUpdated,
  onDeleted,
}: Props) {
  const [data, setData] = useState<ValuationData>(() =>
    structuredClone(valuation),
  );

  const [activeTab, setActiveTab] = useState<Tab>("management");

  const [saving, setSaving] = useState(false);

  const [deleting, setDeleting] = useState(false);

  const [error, setError] = useState("");

  const [dirty, setDirty] = useState(false);

  const busy = saving || deleting;

  const whatsappUrl = getWhatsAppUrl(
    data.phone,
    `Hola ${data.name}, nos comunicamos desde la inmobiliaria por tu solicitud de tasación.`,
  );

  /* ========================================= */
  /* ACTUALIZAR CAMPOS                         */
  /* ========================================= */

  function handleChange(values: Partial<ValuationData>) {
    setData((previous) => ({
      ...previous,
      ...values,
    }));

    setDirty(true);

    setError("");
  }

  /* ========================================= */
  /* ACTUALIZAR ESTADO                         */
  /* ========================================= */

  function handleStatusChange(status: ValuationStatus) {
    handleChange({
      status,

      ...(status !== "completada"
        ? {
            completedAt: null,
          }
        : {}),
    });
  }

  /* ========================================= */
  /* PROGRAMAR FECHA DE VISITA                 */
  /* ========================================= */

  function handleVisitDateChange(value: string) {
    /* Eliminar fecha de visita */

    if (!value) {
      handleChange({
        visitDate: null,

        status:
          data.status === "visita_programada" ? "contactada" : data.status,
      });

      return;
    }

    /* Convertir fecha */

    const visitDate = new Date(value);

    if (!Number.isFinite(visitDate.getTime())) {
      return;
    }

    /* Programar automáticamente la visita */

    handleChange({
      visitDate: visitDate.toISOString(),

      status: "visita_programada",

      completedAt: null,
    });
  }

  /* ========================================= */
  /* MARCAR VISITA PROGRAMADA                  */
  /* ========================================= */

  function handleScheduleVisit() {
    if (!data.visitDate) {
      toast.error("Seleccioná una fecha y horario para la visita");

      return;
    }

    handleChange({
      status: "visita_programada",

      completedAt: null,
    });

    toast.info("Guardá los cambios para programar la visita");
  }

  /* ========================================= */
  /* CERRAR PANEL                              */
  /* ========================================= */

  function handleClose() {
    if (busy) return;

    if (
      dirty &&
      !window.confirm("¿Querés cerrar el panel sin guardar los cambios?")
    ) {
      return;
    }

    onClose();
  }

  /* ========================================= */
  /* GUARDAR CAMBIOS                           */
  /* ========================================= */

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (busy) return;

    /* ======================================= */
    /* VALIDAR DATOS                           */
    /* ======================================= */

    const validation = createValuationSchema.safeParse({
      ...data,

      email: data.email.trim(),

      isRead: true,

      completedAt: data.status === "completada" ? data.completedAt : null,
    });

    if (!validation.success) {
      const issue = validation.error.issues[0];

      const field = issue?.path[0];

      const message = issue?.message || "Revisá los datos ingresados";

      if (
        field === "estimatedValue" ||
        field === "estimatedCurrency" ||
        field === "valuationNotes"
      ) {
        setActiveTab("valuation");
      } else if (
        field === "visitDate" ||
        field === "status" ||
        field === "internalNotes"
      ) {
        setActiveTab("management");
      } else {
        setActiveTab("property");
      }

      setError(message);

      toast.error(message);

      return;
    }

    /* ======================================= */
    /* ACTUALIZAR TASACIÓN                     */
    /* ======================================= */

    try {
      setSaving(true);

      setError("");

      const updated = await updateValuation(valuation._id, validation.data);

      setData(structuredClone(updated));

      setDirty(false);

      toast.success("Tasación actualizada correctamente");

      onUpdated(updated);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "No se pudo actualizar la tasación";

      setError(message);

      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  /* ========================================= */
  /* ELIMINAR TASACIÓN                         */
  /* ========================================= */

  async function handleDelete() {
    if (busy) return;

    const confirmed = window.confirm(
      "¿Estás seguro de que querés eliminar esta tasación? Esta acción no se puede deshacer.",
    );

    if (!confirmed) return;

    try {
      setDeleting(true);

      await deleteValuation(valuation._id);

      toast.success("Tasación eliminada correctamente");

      onDeleted();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "No se pudo eliminar la tasación",
      );
    } finally {
      setDeleting(false);
    }
  }

  /* ========================================= */
  /* RENDERIZADO                               */
  /* ========================================= */

  return (
    <div className="fixed inset-0 z-[1000] flex justify-end bg-slate-950/40 backdrop-blur-[2px]">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="valuation-detail-title"
        className="flex h-dvh w-full max-w-2xl flex-col bg-white shadow-2xl"
      >
        {/* ========================================= */}
        {/* ENCABEZADO                                */}
        {/* ========================================= */}

        <header className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <ClipboardList size={23} />
            </div>

            <div>
              <h2
                id="valuation-detail-title"
                className="text-lg font-bold text-slate-900"
              >
                Detalle de tasación
              </h2>

              <p className="text-xs text-slate-500">
                Gestión y valoración del inmueble
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={busy}
            aria-label="Cerrar"
            onClick={handleClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={22} />
          </button>
        </header>

        {/* ========================================= */}
        {/* RESUMEN DEL PROPIETARIO                   */}
        {/* ========================================= */}

        <div className="border-b border-slate-200 bg-slate-50 p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600">
              <UserRound size={25} />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="break-words text-base font-bold text-slate-900">
                {data.name}
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                {PROPERTY_TYPE_LABELS[data.propertyType]}

                {" · "}

                {data.city}

                {" · "}

                {VALUATION_OPERATION_LABELS[data.operation]}
              </p>

              <span
                className={`mt-2 inline-flex rounded-md px-2 py-1 text-[11px] font-semibold ${
                  VALUATION_STATUS_STYLES[data.status]
                }`}
              >
                {VALUATION_STATUS_LABELS[data.status]}
              </span>
            </div>
          </div>

          {/* INFORMACIÓN DEL INMUEBLE */}

          <div className="mt-3 space-y-2 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <MapPin size={15} className="shrink-0" />

              <span>
                {data.address}, {data.city}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <CalendarDays size={15} />
              Solicitud recibida: {formatContactDate(valuation.createdAt)}
            </div>
          </div>

          {/* CONTACTO DIRECTO */}

          <div className="mt-4 flex flex-wrap gap-2">
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <MessageCircle size={15} />
                WhatsApp
              </a>
            )}

            {data.email && (
              <a
                href={`mailto:${encodeURIComponent(data.email)}`}
                className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                <Mail size={15} />
                Correo
              </a>
            )}

            {data.phone && (
              <a
                href={`tel:${data.phone.replace(/[^\d+]/g, "")}`}
                className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                <Phone size={15} />
                Llamar
              </a>
            )}
          </div>
        </div>

        {/* ========================================= */}
        {/* PESTAÑAS                                  */}
        {/* ========================================= */}

        <nav className="grid shrink-0 grid-cols-3 border-b border-slate-200">
          {TABS.map((tab) => {
            const Icon = tab.icon;

            return (
              <button
                key={tab.id}
                type="button"
                disabled={busy}
                aria-pressed={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center justify-center gap-2 border-b-2 px-2 py-3.5 text-xs font-semibold transition-colors ${
                  activeTab === tab.id
                    ? "border-blue-600 bg-blue-50/50 text-blue-600"
                    : "border-transparent text-slate-500 hover:bg-slate-50"
                }`}
              >
                <Icon size={17} />

                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* ========================================= */}
        {/* FORMULARIO                                */}
        {/* ========================================= */}

        <form
          noValidate
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex-1 overflow-y-auto p-5">
            <fieldset disabled={busy} className="space-y-5">
              {/* ========================================= */}
              {/* PESTAÑA INMUEBLE                          */}
              {/* ========================================= */}

              {activeTab === "property" && (
                <ValuationFields data={data} onChange={handleChange} />
              )}

              {/* ========================================= */}
              {/* PESTAÑA GESTIÓN                           */}
              {/* ========================================= */}

              {activeTab === "management" && (
                <>
                  {/* ESTADO DE LA SOLICITUD */}

                  <section>
                    <h3 className="mb-4 text-sm font-semibold text-slate-800">
                      Estado de la solicitud
                    </h3>

                    <label className="block">
                      <span className={labelClass}>Estado actual</span>

                      <select
                        value={data.status}
                        onChange={(event) =>
                          handleStatusChange(
                            event.target.value as ValuationStatus,
                          )
                        }
                        className={inputClass}
                      >
                        {Object.entries(VALUATION_STATUS_LABELS).map(
                          ([value, label]) => (
                            <option key={value} value={value}>
                              {label}
                            </option>
                          ),
                        )}
                      </select>
                    </label>
                  </section>

                  {/* ========================================= */}
                  {/* PROGRAMAR VISITA                          */}
                  {/* ========================================= */}

                  <section className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-800">
                      <CalendarDays size={18} className="text-purple-600" />
                      Visita al inmueble
                    </h3>

                    {/* FECHA Y HORARIO */}

                    <label className="block">
                      <span className={labelClass}>
                        Fecha y horario de visita
                        {data.status === "visita_programada" && " *"}
                      </span>

                      <input
                        type="datetime-local"
                        value={toLocalDateTime(data.visitDate)}
                        onChange={(event) =>
                          handleVisitDateChange(event.target.value)
                        }
                        className={inputClass}
                      />
                    </label>

                    {/* INFORMACIÓN DE LA VISITA */}

                    {data.visitDate && (
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-medium text-purple-700">
                          {formatContactDate(data.visitDate)}
                        </p>

                        {data.status === "visita_programada" ? (
                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-100 px-3 py-2 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 size={15} />
                            Visita programada
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={handleScheduleVisit}
                            className="rounded-lg bg-purple-100 px-3 py-2 text-xs font-semibold text-purple-700 transition-colors hover:bg-purple-200"
                          >
                            Marcar visita programada
                          </button>
                        )}
                      </div>
                    )}

                    {/* DESCRIPCIÓN */}

                    <p className="mt-3 text-xs leading-relaxed text-slate-500">
                      Registrá cuándo se realizará la visita para evaluar el
                      inmueble. Al seleccionar una fecha, la solicitud cambiará
                      automáticamente al estado Visita programada.
                    </p>

                    {/* INFORMACIÓN DE AGENDA */}

                    {data.status === "visita_programada" && data.visitDate && (
                      <div className="mt-4 flex items-start gap-2 rounded-lg border border-purple-100 bg-purple-50 p-3">
                        <CalendarDays
                          size={17}
                          className="shrink-0 text-purple-600"
                        />

                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-purple-800">
                            Integración con Agenda
                          </p>

                          <p className="mt-1 text-xs leading-relaxed text-purple-700">
                            Al guardar los cambios, la visita aparecerá
                            automáticamente en Agenda. El sistema generará los
                            recordatorios correspondientes según su fecha y
                            horario.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* ADVERTENCIA DE ESTADO */}

                    {data.visitDate && data.status !== "visita_programada" && (
                      <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-100 bg-amber-50 p-3">
                        <AlertCircle
                          size={17}
                          className="shrink-0 text-amber-600"
                        />

                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-amber-800">
                            Recordatorios desactivados
                          </p>

                          <p className="mt-1 text-xs leading-relaxed text-amber-700">
                            La visita tiene una fecha registrada, pero la
                            solicitud no se encuentra en estado Visita
                            programada. No se generarán recordatorios mientras
                            mantenga este estado.
                          </p>
                        </div>
                      </div>
                    )}
                  </section>

                  {/* ========================================= */}
                  {/* OBSERVACIONES                             */}
                  {/* ========================================= */}

                  <label className="block">
                    <span className={labelClass}>Observaciones internas</span>

                    <textarea
                      maxLength={10000}
                      value={data.internalNotes}
                      onChange={(event) =>
                        handleChange({
                          internalNotes: event.target.value,
                        })
                      }
                      placeholder="Coordinación con el propietario, información de la visita..."
                      className={`${textareaClass} min-h-[180px]`}
                    />
                  </label>

                  {/* ========================================= */}
                  {/* FECHA DE FINALIZACIÓN                     */}
                  {/* ========================================= */}

                  {data.status === "completada" && data.completedAt && (
                    <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                      <CheckCircle2
                        size={20}
                        className="shrink-0 text-emerald-600"
                      />

                      <div>
                        <p className="text-xs font-semibold text-emerald-800">
                          Tasación completada
                        </p>

                        <p className="mt-1 text-xs text-emerald-700">
                          {formatContactDate(data.completedAt)}
                        </p>
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* ========================================= */}
              {/* PESTAÑA TASACIÓN                          */}
              {/* ========================================= */}

              {activeTab === "valuation" && (
                <>
                  {/* VALOR ESTIMADO */}

                  <section>
                    <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-800">
                      <Calculator size={18} className="text-blue-600" />
                      Valor estimado del inmueble
                    </h3>

                    <div className="grid grid-cols-3 gap-3">
                      {/* MONEDA */}

                      <label>
                        <span className={labelClass}>Moneda</span>

                        <select
                          value={data.estimatedCurrency}
                          onChange={(event) =>
                            handleChange({
                              estimatedCurrency: event.target
                                .value as PropertyCurrency,
                            })
                          }
                          className={inputClass}
                        >
                          <option value="USD">USD</option>

                          <option value="ARS">ARS</option>
                        </select>
                      </label>

                      {/* IMPORTE */}

                      <label className="col-span-2">
                        <span className={labelClass}>
                          Valor estimado
                          {data.status === "completada" && " *"}
                        </span>

                        <input
                          type="number"
                          min={0}
                          step="0.01"
                          value={data.estimatedValue ?? ""}
                          onChange={(event) =>
                            handleChange({
                              estimatedValue:
                                event.target.value === ""
                                  ? null
                                  : Number(event.target.value),
                            })
                          }
                          placeholder="0"
                          className={inputClass}
                        />
                      </label>
                    </div>
                  </section>

                  {/* ========================================= */}
                  {/* VISTA PREVIA DEL VALOR                    */}
                  {/* ========================================= */}

                  <section className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-5">
                    <p className="text-xs font-medium text-emerald-700">
                      Valoración estimada
                    </p>

                    <p className="mt-2 break-words text-3xl font-bold text-emerald-800">
                      {formatEstimatedValue(
                        data.estimatedValue,
                        data.estimatedCurrency,
                      )}
                    </p>

                    <p className="mt-2 text-xs text-emerald-700">
                      {data.operation === "venta"
                        ? "Valor estimado de venta"
                        : "Valor estimado de alquiler mensual"}
                    </p>
                  </section>

                  {/* ========================================= */}
                  {/* FUNDAMENTOS                               */}
                  {/* ========================================= */}

                  <label className="block">
                    <span className={labelClass}>
                      Fundamentos de la tasación
                    </span>

                    <textarea
                      maxLength={10000}
                      value={data.valuationNotes}
                      onChange={(event) =>
                        handleChange({
                          valuationNotes: event.target.value,
                        })
                      }
                      placeholder="Explicá los criterios utilizados, propiedades comparables, ubicación, estado de conservación..."
                      className={`${textareaClass} min-h-[200px]`}
                    />
                  </label>

                  {/* ========================================= */}
                  {/* COMPLETAR TASACIÓN                        */}
                  {/* ========================================= */}

                  <div className="rounded-xl border border-slate-200 p-4">
                    <h3 className="text-sm font-semibold text-slate-800">
                      Finalizar tasación
                    </h3>

                    <p className="mt-2 text-xs leading-relaxed text-slate-500">
                      Una vez establecido el valor estimado, podés marcar la
                      solicitud como completada. La fecha de finalización se
                      registrará automáticamente al guardar.
                    </p>

                    <button
                      type="button"
                      disabled={
                        data.status === "completada" ||
                        data.estimatedValue === null ||
                        !Number.isFinite(data.estimatedValue) ||
                        data.estimatedValue <= 0
                      }
                      onClick={() => {
                        handleStatusChange("completada");

                        toast.info(
                          "Guardá los cambios para completar la tasación",
                        );
                      }}
                      className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-xs font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <CheckCircle2 size={17} />

                      {data.status === "completada"
                        ? "Marcada como completada"
                        : "Marcar como completada"}
                    </button>
                  </div>

                  {/* INFORMACIÓN */}

                  <div className="flex items-start gap-2 rounded-lg bg-blue-50 p-3 text-xs leading-relaxed text-blue-700">
                    <Info size={17} className="shrink-0" />
                    El valor es determinado manualmente por la inmobiliaria. El
                    sistema no realiza tasaciones automáticas.
                  </div>
                </>
              )}
            </fieldset>

            {/* ========================================= */}
            {/* MENSAJE DE ERROR                          */}
            {/* ========================================= */}

            {error && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700"
              >
                <AlertCircle size={17} className="shrink-0" />

                {error}
              </div>
            )}
          </div>

          {/* ========================================= */}
          {/* ACCIONES                                  */}
          {/* ========================================= */}

          <footer className="flex items-center justify-between gap-3 border-t border-slate-200 bg-white px-5 py-4">
            {/* ELIMINAR */}

            <button
              type="button"
              disabled={busy}
              onClick={handleDelete}
              className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
            >
              {deleting ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <Trash2 size={16} />
              )}
              Eliminar
            </button>

            {/* GUARDAR */}

            <div className="flex items-center gap-3">
              {dirty && (
                <span className="hidden text-[11px] text-amber-600 sm:block">
                  Cambios sin guardar
                </span>
              )}

              <button
                type="submit"
                disabled={busy}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <Save size={16} />
                )}

                {saving ? "Guardando..." : "Guardar cambios"}
              </button>
            </div>
          </footer>
        </form>
      </section>
    </div>
  );
}
