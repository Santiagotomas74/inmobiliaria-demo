"use client";

import Link from "next/link";

import { useEffect, useRef, useState } from "react";

import { createPortal } from "react-dom";

import {
  X,
  CalendarDays,
  Clock3,
  UserRound,
  Phone,
  Mail,
  MapPin,
  Building2,
  Pencil,
  Trash2,
  CheckCircle2,
  ExternalLink,
  MessageCircle,
  LoaderCircle,
  FileText,
  AlertCircle,
} from "lucide-react";

import { toast } from "sonner";

import {
  AGENDA_EVENT_STATUSES,
  type AgendaEvent,
  type AgendaEventStatus,
} from "@/types/agenda";

import {
  deleteAgendaEvent,
  updateAgendaEventStatus,
} from "@/services/agendaService";

import {
  getAgendaTypeConfig,
  formatAgendaDate,
  formatAgendaTimeRange,
  AGENDA_STATUS_LABELS,
  AGENDA_STATUS_STYLES,
  AGENDA_PRIORITY_LABELS,
  AGENDA_PRIORITY_STYLES,
  AGENDA_SOURCE_LABELS,
} from "./agendaUtils";

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

type Props = {
  event: AgendaEvent;

  onClose: () => void;

  onEdit: (event: AgendaEvent) => void;

  onUpdated: (event: AgendaEvent) => void;

  onDeleted: () => void;
};

/* ========================================= */
/* WHATSAPP                                  */
/* ========================================= */

function getWhatsAppUrl(phone: string): string | null {
  if (!phone.trim().startsWith("+")) {
    return null;
  }

  const digits = phone.replace(/\D/g, "");

  if (!/^[1-9]\d{7,14}$/.test(digits)) {
    return null;
  }

  return `https://wa.me/${digits}`;
}

/* ========================================= */
/* COMPONENTE                                */
/* ========================================= */

export default function AgendaEventDetail({
  event,
  onClose,
  onEdit,
  onUpdated,
  onDeleted,
}: Props) {
  const [busy, setBusy] = useState(false);

  const [error, setError] = useState("");

  const busyRef = useRef(false);

  const dialogRef = useRef<HTMLDivElement>(null);

  const config = getAgendaTypeConfig(event.type);

  const Icon = config.icon;

  const isValuation = event.source === "valuation";

  const whatsappUrl = getWhatsAppUrl(event.clientPhone);

  /* ======================================= */
  /* GESTIONAR MODAL                         */
  /* ======================================= */

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;

    const previousFocus = document.activeElement as HTMLElement | null;

    document.body.style.overflow = "hidden";

    dialogRef.current?.focus();

    function handleTab(event: KeyboardEvent) {
      if (event.key !== "Tab") return;

      const elements = dialogRef.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), select:not([disabled]), a[href], [tabindex="0"]',
      );

      if (!elements?.length) {
        event.preventDefault();
        return;
      }

      const first = elements[0];
      const last = elements[elements.length - 1];

      if (
        event.shiftKey &&
        (document.activeElement === first ||
          document.activeElement === dialogRef.current)
      ) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleTab);

    return () => {
      document.body.style.overflow = previousOverflow;

      document.removeEventListener("keydown", handleTab);

      previousFocus?.focus();
    };
  }, []);

  function handleClose() {
    if (!busyRef.current) {
      onClose();
    }
  }

  /* ======================================= */
  /* CAMBIAR ESTADO                          */
  /* ======================================= */

  async function handleStatusChange(status: AgendaEventStatus) {
    if (busyRef.current || isValuation || status === event.status) {
      return;
    }

    busyRef.current = true;

    setBusy(true);
    setError("");

    try {
      const updatedEvent = await updateAgendaEventStatus(event._id, status);

      toast.success("Estado actualizado");

      onUpdated(updatedEvent);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "No se pudo actualizar el estado",
      );
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  /* ======================================= */
  /* ELIMINAR COMPROMISO                     */
  /* ======================================= */

  async function handleDelete() {
    if (busyRef.current || isValuation) return;

    const confirmed = window.confirm(
      `¿Querés eliminar el compromiso "${event.title}"? Esta acción no se puede deshacer.`,
    );

    if (!confirmed) return;

    busyRef.current = true;

    setBusy(true);
    setError("");

    try {
      await deleteAgendaEvent(event._id);

      toast.success("Compromiso eliminado");

      onDeleted();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "No se pudo eliminar el compromiso",
      );
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  /* ======================================= */
  /* RENDERIZADO                             */
  /* ======================================= */

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex justify-end bg-slate-950/40 backdrop-blur-[2px]"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          handleClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="agenda-detail-title"
        tabIndex={-1}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.stopPropagation();
            handleClose();
          }
        }}
        className="flex h-dvh w-full max-w-xl flex-col bg-white shadow-2xl outline-none"
      >
        {/* ENCABEZADO */}

        <header className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-200 p-5">
          <div className="flex min-w-0 items-start gap-3">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${config.background} ${config.color}`}
            >
              <Icon size={24} />
            </div>

            <div className="min-w-0">
              <p className={`text-xs font-semibold ${config.color}`}>
                {config.label}
              </p>

              <h2
                id="agenda-detail-title"
                className="mt-1 break-words text-lg font-bold text-slate-900"
              >
                {event.title}
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                {AGENDA_SOURCE_LABELS[event.source]}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={handleClose}
            aria-label="Cerrar detalle"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={22} />
          </button>
        </header>

        {/* CONTENIDO */}

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5">
          {/* ESTADO Y PRIORIDAD */}

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${AGENDA_STATUS_STYLES[event.status]}`}
            >
              {AGENDA_STATUS_LABELS[event.status]}
            </span>

            <span
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${AGENDA_PRIORITY_STYLES[event.priority]}`}
            >
              Prioridad: {AGENDA_PRIORITY_LABELS[event.priority]}
            </span>
          </div>

          {/* FECHA Y HORARIO */}

          <section className="space-y-4 rounded-xl border border-slate-200 p-4">
            <h3 className="text-sm font-semibold text-slate-800">
              Fecha y horario
            </h3>

            <div className="flex items-center gap-3">
              <CalendarDays size={19} className="shrink-0 text-blue-600" />

              <p className="text-sm text-slate-700">
                {formatAgendaDate(event.startDate)}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Clock3 size={19} className="shrink-0 text-blue-600" />

              <p className="text-sm text-slate-700">
                {formatAgendaTimeRange(
                  event.startDate,
                  event.endDate,
                  event.allDay,
                )}
              </p>
            </div>

            {event.endDate && !event.allDay && (
              <p className="pl-8 text-xs text-slate-500">
                Finaliza: {formatAgendaDate(event.endDate)}
              </p>
            )}
          </section>

          {/* CLIENTE */}

          <section className="space-y-4 rounded-xl border border-slate-200 p-4">
            <h3 className="text-sm font-semibold text-slate-800">
              Datos del cliente
            </h3>

            <div className="flex items-center gap-3">
              <UserRound size={18} className="shrink-0 text-slate-400" />

              <p className="text-sm font-medium text-slate-700">
                {event.clientName || "Sin cliente asociado"}
              </p>
            </div>

            {event.clientPhone && (
              <div className="flex items-center gap-3">
                <Phone size={17} className="shrink-0 text-slate-400" />

                <a
                  href={`tel:${event.clientPhone.replace(/[^\d+]/g, "")}`}
                  className="text-sm text-slate-600 hover:text-blue-600"
                >
                  {event.clientPhone}
                </a>
              </div>
            )}

            {event.clientEmail && (
              <div className="flex items-center gap-3">
                <Mail size={17} className="shrink-0 text-slate-400" />

                <a
                  href={`mailto:${event.clientEmail}`}
                  className="min-w-0 break-all text-sm text-slate-600 hover:text-blue-600"
                >
                  {event.clientEmail}
                </a>
              </div>
            )}

            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
              >
                <MessageCircle size={16} />
                Contactar por WhatsApp
              </a>
            )}
          </section>

          {/* UBICACIÓN */}

          <section className="space-y-4 rounded-xl border border-slate-200 p-4">
            <h3 className="text-sm font-semibold text-slate-800">
              Ubicación y propiedad
            </h3>

            <div className="flex items-start gap-3">
              <MapPin size={18} className="shrink-0 text-slate-400" />

              <p className="break-words text-sm text-slate-700">
                {event.location || "Sin ubicación registrada"}
              </p>
            </div>

            {event.location && (
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.location)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs font-semibold text-blue-600 hover:underline"
              >
                <MapPin size={15} />
                Ver ubicación en Google Maps
                <ExternalLink size={12} />
              </a>
            )}

            {event.propertyId && (
              <Link
                href={`/admin/propiedades/${event.propertyId}/editar`}
                className="flex items-center gap-3 rounded-lg border border-blue-100 bg-blue-50 p-3 text-blue-700 hover:bg-blue-100"
              >
                <Building2 size={19} className="shrink-0" />

                <span className="min-w-0 flex-1 break-words text-xs font-semibold">
                  {event.propertyTitle || "Ver propiedad vinculada"}
                </span>

                <ExternalLink size={15} />
              </Link>
            )}
          </section>

          {/* DESCRIPCIÓN */}

          {event.description && (
            <section className="space-y-3 rounded-xl border border-slate-200 p-4">
              <div className="flex items-center gap-2">
                <FileText size={17} className="text-slate-400" />

                <h3 className="text-sm font-semibold text-slate-800">
                  Descripción
                </h3>
              </div>

              <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-600">
                {event.description}
              </p>
            </section>
          )}

          {/* OBSERVACIONES */}

          <section className="space-y-3 rounded-xl border border-slate-200 p-4">
            <h3 className="text-sm font-semibold text-slate-800">
              Observaciones internas
            </h3>

            <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-600">
              {event.notes || "No hay observaciones registradas."}
            </p>
          </section>

          {/* ORIGEN TASACIÓN */}

          {isValuation && (
            <section className="space-y-3 rounded-xl border border-violet-200 bg-violet-50 p-4">
              <h3 className="text-sm font-semibold text-violet-800">
                Visita vinculada a una tasación
              </h3>

              <p className="text-xs leading-relaxed text-violet-700">
                Para reprogramar o cancelar esta visita, gestioná la solicitud
                desde el módulo de Tasaciones. Los cambios se reflejarán
                automáticamente en la agenda.
              </p>

              <Link
                href="/admin/tasaciones"
                className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-violet-700"
              >
                Ir a Tasaciones
                <ExternalLink size={14} />
              </Link>
            </section>
          )}

          {/* ORIGEN CONSULTA */}

          {event.source === "contact" && (
            <section className="space-y-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
              <h3 className="text-sm font-semibold text-blue-800">
                Consulta vinculada
              </h3>

              <Link
                href="/admin/consultas"
                className="inline-flex items-center gap-2 text-xs font-semibold text-blue-600 hover:underline"
              >
                Ir a Consultas
                <ExternalLink size={14} />
              </Link>
            </section>
          )}

          {/* CAMBIAR ESTADO */}

          {!isValuation && (
            <section className="space-y-3 rounded-xl border border-slate-200 p-4">
              <h3 className="text-sm font-semibold text-slate-800">
                Gestionar estado
              </h3>

              <select
                aria-label="Cambiar estado"
                value={event.status}
                disabled={busy}
                onChange={(event) =>
                  handleStatusChange(event.target.value as AgendaEventStatus)
                }
                className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 disabled:opacity-50"
              >
                {AGENDA_EVENT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {AGENDA_STATUS_LABELS[status]}
                  </option>
                ))}
              </select>

              {event.status !== "completed" && event.status !== "cancelled" && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleStatusChange("completed")}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
                >
                  <CheckCircle2 size={17} />
                  Marcar como realizado
                </button>
              )}
            </section>
          )}

          {/* ERROR */}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700"
            >
              <AlertCircle size={17} className="shrink-0" />

              {error}
            </div>
          )}
        </div>

        {/* ACCIONES */}

        <footer className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 p-4">
          {!isValuation ? (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={handleDelete}
                className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-3 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
              >
                <Trash2 size={15} />
                Eliminar
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={() => onEdit(event)}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {busy ? (
                  <LoaderCircle size={15} className="animate-spin" />
                ) : (
                  <Pencil size={15} />
                )}
                Editar compromiso
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleClose}
              className="ml-auto rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cerrar
            </button>
          )}
        </footer>
      </div>
    </div>,
    document.body,
  );
}
