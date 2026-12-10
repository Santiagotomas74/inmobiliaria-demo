"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

import {
  CalendarPlus,
  CalendarDays,
  X,
  Save,
  LoaderCircle,
  Search,
  Building2,
  UserRound,
  MapPin,
  Clock3,
  FileText,
  AlertCircle,
} from "lucide-react";

import { createPortal } from "react-dom";
import type { Contact } from "@/types/contact";
import { toast } from "sonner";

import {
  AGENDA_EVENT_TYPES,
  AGENDA_EVENT_STATUSES,
  AGENDA_PRIORITIES,
  type AgendaEvent,
  type AgendaEventType,
  type AgendaEventStatus,
  type AgendaPriority,
} from "@/types/agenda";

import type { Property } from "@/types/property";

import { createAgendaEvent, updateAgendaEvent } from "@/services/agendaService";

import { getProperties, getPropertyById } from "@/services/propertyService";

import {
  createAgendaEventSchema,
  type CreateAgendaEventInput,
  type UpdateAgendaEventInput,
} from "@/validations/agenda";

import {
  AGENDA_TYPE_CONFIG,
  AGENDA_STATUS_LABELS,
  AGENDA_PRIORITY_LABELS,
  getDateKey,
  addCalendarDays,
} from "./agendaUtils";

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

type Props = {
  selectedDate: string;

  event?: AgendaEvent;

  contact?: Contact;

  onClose: () => void;

  onSaved: (event: AgendaEvent) => void;
};

type FormData = {
  title: string;
  description: string;

  type: AgendaEventType;
  status: AgendaEventStatus;
  priority: AgendaPriority;

  date: string;
  startTime: string;
  endTime: string;
  endDate: string;
  allDay: boolean;

  clientName: string;
  clientPhone: string;
  clientEmail: string;

  location: string;

  propertyId: string | null;
  propertyTitle: string;

  notes: string;
};

/* ========================================= */
/* ESTILOS                                   */
/* ========================================= */

const inputClass = `
  h-11 w-full rounded-lg border border-slate-200
  bg-white px-3 text-sm text-slate-700
  outline-none transition-colors
  placeholder:text-slate-400
  focus:border-blue-500 focus:ring-2
  focus:ring-blue-100
  disabled:bg-slate-50 disabled:opacity-60
`;

const labelClass = "mb-1.5 block text-xs font-semibold text-slate-600";

const textareaClass = `
  min-h-[90px] w-full resize-y rounded-lg
  border border-slate-200 bg-white px-3 py-2.5
  text-sm text-slate-700 outline-none
  placeholder:text-slate-400
  focus:border-blue-500 focus:ring-2
  focus:ring-blue-100
`;

const sectionClass = "space-y-4 rounded-xl border border-slate-200 p-4";
/* ========================================= */
/* FORMATEAR HORA PARA INPUT                  */
/* ========================================= */

function getInputTime(value: string | Date): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires",

    hour: "2-digit",

    minute: "2-digit",

    hourCycle: "h23",
  }).format(date);
}

/* ========================================= */
/* DATOS INICIALES                           */
/* ========================================= */

function getInitialData(
  selectedDate: string,
  event?: AgendaEvent,
  contact?: Contact,
): FormData {
  /* ======================================= */
  /* EDITAR COMPROMISO EXISTENTE             */
  /* ======================================= */

  if (event) {
    return {
      title: event.title,
      description: event.description,

      type: event.type,
      status: event.status,
      priority: event.priority,

      date: getDateKey(event.startDate),

      startTime: getInputTime(event.startDate),

      endTime: event.endDate ? getInputTime(event.endDate) : "",

      endDate: event.endDate ? getDateKey(event.endDate) : "",

      allDay: event.allDay,

      clientName: event.clientName,
      clientPhone: event.clientPhone,
      clientEmail: event.clientEmail,

      location: event.location,

      propertyId: event.propertyId,
      propertyTitle: event.propertyTitle,

      notes: event.notes,
    };
  }

  /* ======================================= */
  /* CREAR DESDE UNA CONSULTA                */
  /* ======================================= */

  if (contact) {
    const hasProperty = Boolean(contact.propertyId);

    const title = hasProperty
      ? `Visita a ${contact.propertyTitle || "propiedad"}`
      : `Reunión con ${contact.name}`;

    const priority: AgendaPriority =
      contact.priority === "alta"
        ? "high"
        : contact.priority === "baja"
          ? "low"
          : "normal";

    return {
      title: title.slice(0, 150),

      description: "",

      type: hasProperty ? "property_visit" : "office_meeting",

      status: "scheduled",

      priority,

      date: selectedDate,

      startTime: "09:00",

      endTime: "",

      endDate: "",

      allDay: false,

      clientName: contact.name,

      clientPhone: contact.phone,

      clientEmail: contact.email,

      location: "",

      propertyId: contact.propertyId ?? null,

      propertyTitle: contact.propertyTitle || "",

      notes: "",
    };
  }

  /* ======================================= */
  /* CREAR COMPROMISO MANUAL                 */
  /* ======================================= */

  return {
    title: "",
    description: "",

    type: "property_visit",
    status: "scheduled",
    priority: "normal",

    date: selectedDate,

    startTime: "09:00",

    endTime: "",
    endDate: "",

    allDay: false,

    clientName: "",
    clientPhone: "",
    clientEmail: "",

    location: "",

    propertyId: null,
    propertyTitle: "",

    notes: "",
  };
}

/* ========================================= */
/* CONVERTIR FECHA ARGENTINA A UTC           */
/* ========================================= */

function toISODate(date: string, time: string): string {
  const value = new Date(`${date}T${time}:00-03:00`);

  if (Number.isNaN(value.getTime())) {
    throw new Error("La fecha ingresada no es válida");
  }

  return value.toISOString();
}

/* ========================================= */
/* COMPONENTE                                */
/* ========================================= */
export default function AgendaEventForm({
  selectedDate,
  event,
  contact,
  onClose,
  onSaved,
}: Props) {
  const isEditing = Boolean(event);

  /* ======================================= */
  /* ESTADOS                                 */
  /* ======================================= */

  const [form, setForm] = useState<FormData>(() =>
    getInitialData(selectedDate, event, contact),
  );

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const [propertySearch, setPropertySearch] = useState("");

  const [properties, setProperties] = useState<Property[]>([]);

  const [searching, setSearching] = useState(false);

  const [searchError, setSearchError] = useState("");

  const [showProperties, setShowProperties] = useState(false);

  const savingRef = useRef(false);

  const dialogRef = useRef<HTMLDivElement>(null);

  const [initialFormSnapshot] = useState(() => JSON.stringify(form));

  const dirty = JSON.stringify(form) !== initialFormSnapshot;
  /* ========================================= */
  /* PRECARGAR DIRECCIÓN DESDE CONSULTA        */
  /* ========================================= */

  useEffect(() => {
    const propertyId = contact?.propertyId;

    if (event || !propertyId) return;

    const controller = new AbortController();

    async function loadContactProperty(id: string) {
      try {
        const property = await getPropertyById(id, controller.signal);

        if (controller.signal.aborted) return;

        setForm((previous) => {
          if (
            previous.propertyId !== id ||
            previous.location.trim() ||
            previous.type !== "property_visit"
          ) {
            return previous;
          }

          return {
            ...previous,

            propertyTitle: property.title,

            location: [property.address, property.city, property.province]
              .filter(Boolean)
              .join(", "),
          };
        });
      } catch {
        if (controller.signal.aborted) return;

        toast.error("No se pudo obtener la dirección de la propiedad");
      }
    }

    void loadContactProperty(propertyId);

    return () => {
      controller.abort();
    };
  }, [contact?.propertyId, event]);

  /* ======================================= */
  /* ACTUALIZAR CAMPOS                       */
  /* ======================================= */

  function updateForm<K extends keyof FormData>(key: K, value: FormData[K]) {
    setForm((previous) => {
      const next: FormData = {
        ...previous,
        [key]: value,
      };

      if (key === "date") {
        const newDate = String(value);

        if (
          next.endDate &&
          (next.endDate === previous.date || next.endDate < newDate)
        ) {
          next.endDate = newDate;
        }
      }

      return next;
    });

    setError("");
  }

  /* ======================================= */
  /* CERRAR FORMULARIO                       */
  /* ======================================= */

  function handleClose() {
    if (savingRef.current) return;

    if (dirty && !window.confirm("Hay cambios sin guardar. ¿Querés salir?")) {
      return;
    }

    onClose();
  }

  /* ======================================= */
  /* BLOQUEAR SCROLL Y GESTIONAR FOCO        */
  /* ======================================= */

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;

    const previousFocus = document.activeElement as HTMLElement | null;

    document.body.style.overflow = "hidden";

    dialogRef.current?.focus();

    function handleTab(event: KeyboardEvent) {
      if (event.key !== "Tab") return;

      const elements = dialogRef.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex="0"]',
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

  /* ======================================= */
  /* BUSCAR PROPIEDADES                      */
  /* ======================================= */

  useEffect(() => {
    if (!showProperties) return;

    const controller = new AbortController();

    const timeout = window.setTimeout(async () => {
      setSearching(true);
      setSearchError("");

      try {
        const response = await getProperties(
          {
            search: propertySearch.trim() || undefined,

            page: 1,
            limit: 8,
          },
          controller.signal,
        );

        if (!controller.signal.aborted) {
          setProperties(response.data);
        }
      } catch {
        if (!controller.signal.aborted) {
          setProperties([]);

          setSearchError("No se pudieron buscar las propiedades.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setSearching(false);
        }
      }
    }, 350);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [propertySearch, showProperties]);

  /* ======================================= */
  /* SELECCIONAR PROPIEDAD                   */
  /* ======================================= */

  function handleSelectProperty(property: Property) {
    setForm((previous) => ({
      ...previous,

      propertyId: property._id,

      propertyTitle: property.title,

      location: [property.address, property.city, property.province]
        .filter(Boolean)
        .join(", "),
    }));

    setPropertySearch("");
    setShowProperties(false);
    setError("");
  }

  function handleRemoveProperty() {
    setForm((previous) => ({
      ...previous,
      propertyId: null,
      propertyTitle: "",
    }));
  }

  /* ======================================= */
  /* GUARDAR COMPROMISO                      */
  /* ======================================= */

  async function handleSubmit(submitEvent: FormEvent<HTMLFormElement>) {
    submitEvent.preventDefault();

    if (savingRef.current) return;

    if (event?.source === "valuation") {
      setError(
        "Las visitas vinculadas a tasaciones deben modificarse desde Tasaciones.",
      );

      return;
    }

    setError("");

    savingRef.current = true;
    setSaving(true);

    try {
      /* FECHA DE INICIO */

      const startDate = toISODate(
        form.date,
        form.allDay ? "00:00" : form.startTime,
      );

      /* FECHA DE FINALIZACIÓN */

      let endDate: string | null = null;

      if (form.allDay) {
        endDate = toISODate(addCalendarDays(form.date, 1), "00:00");
      } else if (form.endTime) {
        endDate = toISODate(form.endDate || form.date, form.endTime);
      }

      if (
        endDate &&
        new Date(endDate).getTime() <= new Date(startDate).getTime()
      ) {
        throw new Error(
          "La fecha y hora de finalización deben ser posteriores al inicio.",
        );
      }
      /* DATOS DEL COMPROMISO */

      const data: CreateAgendaEventInput = {
        title: form.title.trim(),

        description: form.description.trim(),

        type: form.type,
        status: form.status,
        priority: form.priority,

        source:
          event?.source === "contact" || (!event && contact)
            ? "contact"
            : "manual",

        contactId: event ? event.contactId : (contact?._id ?? null),

        startDate,
        endDate,

        allDay: form.allDay,

        clientName: form.clientName.trim(),

        clientPhone: form.clientPhone.trim(),

        clientEmail: form.clientEmail.trim(),

        location: form.location.trim(),

        propertyId: form.propertyId,

        notes: form.notes.trim(),
      };

      /* VALIDACIÓN */

      const validation = createAgendaEventSchema.safeParse(data);

      if (!validation.success) {
        throw new Error(
          validation.error.issues[0]?.message || "Revisá los datos ingresados",
        );
      }

      /* CREAR O ACTUALIZAR */

      let savedEvent: AgendaEvent;

      if (event) {
        const {
          source: _source,
          contactId: _contactId,
          ...editableData
        } = validation.data;

        void _source;
        void _contactId;

        const updateData: UpdateAgendaEventInput = editableData;

        savedEvent = await updateAgendaEvent(event._id, updateData);
      } else {
        savedEvent = await createAgendaEvent(validation.data);
      }

      toast.success(
        isEditing
          ? "Compromiso actualizado correctamente"
          : "Compromiso registrado correctamente",
      );

      onSaved(savedEvent);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "No se pudo guardar el compromiso",
      );
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  /* ======================================= */
  /* RENDERIZADO                             */
  /* ======================================= */

  return createPortal(
    <div
      className="fixed inset-0 z-[1100] flex items-center justify-center bg-slate-950/50 p-2 backdrop-blur-sm sm:p-5"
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
        aria-labelledby="agenda-form-title"
        tabIndex={-1}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.stopPropagation();
            handleClose();
          }
        }}
        className="flex max-h-[95dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl outline-none"
      >
        {/* ENCABEZADO */}

        <header className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-200 p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <CalendarPlus size={23} />
            </div>

            <div>
              <h2
                id="agenda-form-title"
                className="text-lg font-bold text-slate-900"
              >
                {isEditing ? "Editar compromiso" : "Nuevo compromiso"}
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Organizá tus actividades y visitas.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={saving}
            aria-label="Cerrar formulario"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <X size={21} />
          </button>
        </header>

        {/* FORMULARIO */}

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
            {(contact || event?.source === "contact") && (
              <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                  <UserRound size={20} />
                </div>

                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-blue-900">
                    Consulta vinculada
                  </h3>

                  <p className="mt-1 text-xs text-blue-700">
                    Este compromiso está relacionado con una consulta de{" "}
                    <strong>{contact?.name || event?.clientName}</strong>.
                  </p>

                  <p className="mt-1 text-xs text-blue-600">
                    Los datos del cliente pueden modificarse para este
                    compromiso.
                  </p>
                </div>
              </div>
            )}
            {/* INFORMACIÓN GENERAL */}

            <section className={sectionClass}>
              <div className="flex items-center gap-2">
                <CalendarDays size={18} className="text-blue-600" />

                <h3 className="text-sm font-semibold text-slate-800">
                  Información general
                </h3>
              </div>

              <div>
                <label className={labelClass}>Tipo de compromiso *</label>

                <select
                  aria-label="Tipo de compromiso"
                  value={form.type}
                  disabled={saving}
                  onChange={(event) =>
                    updateForm("type", event.target.value as AgendaEventType)
                  }
                  className={inputClass}
                >
                  {AGENDA_EVENT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {AGENDA_TYPE_CONFIG[type].label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Título del compromiso *</label>

                <input
                  aria-label="Título del compromiso"
                  required
                  minLength={3}
                  maxLength={150}
                  value={form.title}
                  disabled={saving}
                  onChange={(event) => updateForm("title", event.target.value)}
                  placeholder="Ej. Visita a departamento"
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Estado</label>

                  <select
                    aria-label="Estado"
                    value={form.status}
                    disabled={saving}
                    onChange={(event) =>
                      updateForm(
                        "status",
                        event.target.value as AgendaEventStatus,
                      )
                    }
                    className={inputClass}
                  >
                    {AGENDA_EVENT_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {AGENDA_STATUS_LABELS[status]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Prioridad</label>

                  <select
                    aria-label="Prioridad"
                    value={form.priority}
                    disabled={saving}
                    onChange={(event) =>
                      updateForm(
                        "priority",
                        event.target.value as AgendaPriority,
                      )
                    }
                    className={inputClass}
                  >
                    {AGENDA_PRIORITIES.map((priority) => (
                      <option key={priority} value={priority}>
                        {AGENDA_PRIORITY_LABELS[priority]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className={labelClass}>Descripción</label>

                <textarea
                  aria-label="Descripción"
                  maxLength={3000}
                  value={form.description}
                  disabled={saving}
                  onChange={(event) =>
                    updateForm("description", event.target.value)
                  }
                  placeholder="Descripción del compromiso..."
                  className={textareaClass}
                />
              </div>
            </section>

            {/* FECHA Y HORARIO */}

            <section className={sectionClass}>
              <div className="flex items-center gap-2">
                <Clock3 size={18} className="text-blue-600" />

                <h3 className="text-sm font-semibold text-slate-800">
                  Fecha y horario
                </h3>
              </div>

              <div>
                <label className={labelClass}>Fecha de inicio *</label>

                <input
                  type="date"
                  aria-label="Fecha de inicio"
                  required
                  value={form.date}
                  disabled={saving}
                  onChange={(event) => updateForm("date", event.target.value)}
                  className={inputClass}
                />
              </div>

              <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
                <input
                  type="checkbox"
                  checked={form.allDay}
                  disabled={saving}
                  onChange={(event) =>
                    updateForm("allDay", event.target.checked)
                  }
                  className="h-4 w-4 accent-blue-600"
                />

                <span className="text-sm font-medium text-slate-700">
                  Compromiso de todo el día
                </span>
              </label>

              {!form.allDay && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={labelClass}>Hora de inicio *</label>

                      <input
                        type="time"
                        aria-label="Hora de inicio"
                        required
                        value={form.startTime}
                        disabled={saving}
                        onChange={(event) =>
                          updateForm("startTime", event.target.value)
                        }
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Hora de finalización</label>

                      <input
                        type="time"
                        aria-label="Hora de finalización"
                        value={form.endTime}
                        disabled={saving}
                        onChange={(event) =>
                          updateForm("endTime", event.target.value)
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>

                  {form.endTime && (
                    <div>
                      <label className={labelClass}>
                        Fecha de finalización
                      </label>

                      <input
                        type="date"
                        aria-label="Fecha de finalización"
                        min={form.date}
                        value={form.endDate || form.date}
                        disabled={saving}
                        onChange={(event) =>
                          updateForm("endDate", event.target.value)
                        }
                        className={inputClass}
                      />
                    </div>
                  )}
                </>
              )}

              <p className="text-[11px] text-slate-400">
                Zona horaria: Buenos Aires, Argentina.
              </p>
            </section>

            {/* DATOS DEL CLIENTE */}

            <section className={sectionClass}>
              <div className="flex items-center gap-2">
                <UserRound size={18} className="text-blue-600" />

                <h3 className="text-sm font-semibold text-slate-800">
                  Datos del cliente
                </h3>
              </div>

              <div>
                <label className={labelClass}>Nombre y apellido</label>

                <input
                  aria-label="Nombre del cliente"
                  maxLength={120}
                  value={form.clientName}
                  disabled={saving}
                  onChange={(event) =>
                    updateForm("clientName", event.target.value)
                  }
                  placeholder="Nombre del cliente"
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Teléfono</label>

                  <input
                    type="tel"
                    aria-label="Teléfono"
                    maxLength={40}
                    value={form.clientPhone}
                    disabled={saving}
                    onChange={(event) =>
                      updateForm("clientPhone", event.target.value)
                    }
                    placeholder="+54 9 11..."
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Correo electrónico</label>

                  <input
                    type="email"
                    aria-label="Correo electrónico"
                    maxLength={200}
                    value={form.clientEmail}
                    disabled={saving}
                    onChange={(event) =>
                      updateForm("clientEmail", event.target.value)
                    }
                    placeholder="cliente@email.com"
                    className={inputClass}
                  />
                </div>
              </div>
            </section>

            {/* PROPIEDAD Y UBICACIÓN */}

            <section className={sectionClass}>
              <div className="flex items-center gap-2">
                <MapPin size={18} className="text-blue-600" />

                <h3 className="text-sm font-semibold text-slate-800">
                  Propiedad y ubicación
                </h3>
              </div>

              <div>
                <label className={labelClass}>Propiedad vinculada</label>

                {form.propertyId ? (
                  <div className="flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50 p-3">
                    <Building2 size={21} className="shrink-0 text-blue-600" />

                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-blue-800">
                        {form.propertyTitle || "Propiedad vinculada"}
                      </p>

                      <p className="mt-1 text-[11px] text-blue-500">
                        Propiedad seleccionada
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={saving}
                      onClick={handleRemoveProperty}
                      aria-label="Quitar propiedad"
                      className="rounded-lg p-2 text-blue-500 hover:bg-blue-100"
                    >
                      <X size={17} />
                    </button>
                  </div>
                ) : (
                  <div>
                    <div className="relative">
                      <Search
                        size={17}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />

                      <input
                        aria-label="Buscar propiedad"
                        value={propertySearch}
                        disabled={saving}
                        onFocus={() => setShowProperties(true)}
                        onChange={(event) => {
                          setPropertySearch(event.target.value);

                          setShowProperties(true);
                        }}
                        placeholder="Buscar propiedad..."
                        className={`${inputClass} pl-10`}
                      />
                    </div>

                    {showProperties && (
                      <div className="mt-2 max-h-56 overflow-y-auto rounded-xl border border-slate-200 bg-white">
                        <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2">
                          <span className="text-xs font-medium text-slate-500">
                            Seleccionar propiedad
                          </span>

                          <button
                            type="button"
                            aria-label="Cerrar búsqueda"
                            onClick={() => setShowProperties(false)}
                            className="text-slate-400"
                          >
                            <X size={15} />
                          </button>
                        </div>

                        {searching ? (
                          <div className="flex items-center justify-center gap-2 p-4 text-xs text-slate-500">
                            <LoaderCircle size={15} className="animate-spin" />
                            Buscando...
                          </div>
                        ) : searchError ? (
                          <p className="p-4 text-xs text-red-600">
                            {searchError}
                          </p>
                        ) : properties.length === 0 ? (
                          <p className="p-4 text-center text-xs text-slate-400">
                            No se encontraron propiedades.
                          </p>
                        ) : (
                          properties.map((property) => (
                            <button
                              key={property._id}
                              type="button"
                              disabled={saving}
                              onClick={() => handleSelectProperty(property)}
                              className="flex w-full items-center gap-3 border-b border-slate-100 p-3 text-left last:border-0 hover:bg-blue-50"
                            >
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100">
                                {property.mainImage ? (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img
                                    src={property.mainImage}
                                    alt=""
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <Building2
                                    size={19}
                                    className="text-slate-400"
                                  />
                                )}
                              </div>

                              <div className="min-w-0">
                                <p className="truncate text-xs font-semibold text-slate-700">
                                  {property.title}
                                </p>

                                <p className="mt-1 truncate text-[11px] text-slate-500">
                                  {property.address}, {property.city}
                                </p>
                              </div>
                            </button>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div>
                <label className={labelClass}>
                  Dirección o lugar de encuentro
                </label>

                <input
                  aria-label="Ubicación"
                  maxLength={300}
                  value={form.location}
                  disabled={saving}
                  onChange={(event) =>
                    updateForm("location", event.target.value)
                  }
                  placeholder="Dirección del inmueble u oficina"
                  className={inputClass}
                />
              </div>
            </section>

            {/* OBSERVACIONES */}

            <section className={sectionClass}>
              <div className="flex items-center gap-2">
                <FileText size={18} className="text-blue-600" />

                <h3 className="text-sm font-semibold text-slate-800">
                  Observaciones internas
                </h3>
              </div>

              <textarea
                aria-label="Observaciones internas"
                maxLength={5000}
                value={form.notes}
                disabled={saving}
                onChange={(event) => updateForm("notes", event.target.value)}
                placeholder="Información adicional sobre el compromiso..."
                className={textareaClass}
              />
            </section>

            {/* ERROR */}

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700"
              >
                <AlertCircle size={17} className="shrink-0" />

                {error}
              </div>
            )}
          </div>

          {/* PIE DEL FORMULARIO */}

          <footer className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 p-4">
            <button
              type="button"
              disabled={saving}
              onClick={handleClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-50"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <Save size={16} />
              )}

              {saving
                ? "Guardando..."
                : isEditing
                  ? "Guardar cambios"
                  : "Registrar compromiso"}
            </button>
          </footer>
        </form>
      </div>
    </div>,
    document.body,
  );
}
