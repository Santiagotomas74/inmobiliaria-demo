"use client";

import { useEffect, useState, type FormEvent } from "react";

import {
  X,
  Save,
  LoaderCircle,
  MessageSquarePlus,
  Building2,
  Search,
  AlertCircle,
} from "lucide-react";

import { toast } from "sonner";

import { createContact } from "@/services/contactService";
import { getProperties } from "@/services/propertyService";

import type { Contact } from "@/types/contact";

import type {
  ContactType,
  ContactSource,
  ContactPriority,
} from "@/types/contact";

import type { Property } from "@/types/property";

import {
  CONTACT_TYPE_LABELS,
  CONTACT_SOURCE_LABELS,
  CONTACT_PRIORITY_LABELS,
  inputClass,
  labelClass,
  textareaClass,
} from "./contactUtils";

type Props = {
  onClose: () => void;
  onSuccess: (contact: Contact) => void;
};

/* ========================================= */
/* DATOS INICIALES                           */
/* ========================================= */

const INITIAL_DATA = {
  name: "",
  email: "",
  phone: "",
  type: "general" as ContactType,
  source: "whatsapp" as ContactSource,
  priority: "normal" as ContactPriority,
  propertyId: null as string | null,
  propertyTitle: "",
  message: "",
  internalNotes: "",
};

/* ========================================= */
/* COMPONENTE                                */
/* ========================================= */

export default function ContactForm({ onClose, onSuccess }: Props) {
  const [data, setData] = useState(INITIAL_DATA);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const [properties, setProperties] = useState<Property[]>([]);

  const [propertySearch, setPropertySearch] = useState("");

  const [loadingProperties, setLoadingProperties] = useState(false);

  const [propertyError, setPropertyError] = useState("");

  /* ========================================= */
  /* BUSCAR PROPIEDADES                        */
  /* ========================================= */

  useEffect(() => {
    if (data.type === "general") return;

    const controller = new AbortController();

    const timeout = window.setTimeout(async () => {
      try {
        setLoadingProperties(true);

        setPropertyError("");

        const response = await getProperties(
          {
            search: propertySearch.trim() || undefined,
            page: 1,
            limit: 20,
          },
          controller.signal,
        );

        if (!controller.signal.aborted) {
          setProperties(response.data);
        }
      } catch {
        if (!controller.signal.aborted) {
          setPropertyError("No se pudieron cargar las propiedades");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingProperties(false);
        }
      }
    }, 300);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [data.type, propertySearch]);

  /* ========================================= */
  /* ACTUALIZAR FORMULARIO                     */
  /* ========================================= */

  function updateField<K extends keyof typeof INITIAL_DATA>(
    key: K,
    value: (typeof INITIAL_DATA)[K],
  ) {
    setData((previous) => ({
      ...previous,
      [key]: value,
    }));

    setError("");
  }

  /* ========================================= */
  /* SELECCIONAR PROPIEDAD                     */
  /* ========================================= */

  function selectProperty(property: Property) {
    setData((previous) => ({
      ...previous,
      propertyId: property._id,
      propertyTitle: property.title,
    }));
  }

  /* ========================================= */
  /* GUARDAR CONSULTA                         */
  /* ========================================= */

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (saving) return;

    try {
      setSaving(true);

      setError("");

      const contact = await createContact({
        ...data,

        name: data.name.trim(),

        email: data.email.trim(),

        phone: data.phone.trim(),

        message: data.message.trim(),

        propertyId: data.type === "general" ? null : data.propertyId,

        status: "pendiente",

        isRead: true,
      });

      toast.success("Consulta registrada correctamente");

      onSuccess(contact);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "No se pudo registrar la consulta";

      setError(message);

      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  /* ========================================= */
  /* RENDERIZADO                               */
  /* ========================================= */

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-sm sm:p-6">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-form-title"
        className="flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        {/* ENCABEZADO */}

        <header className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <MessageSquarePlus size={23} />
            </div>

            <div>
              <h2
                id="contact-form-title"
                className="text-lg font-bold text-slate-900"
              >
                Nueva consulta
              </h2>

              <p className="text-xs text-slate-500">
                Registrá una consulta recibida.
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Cerrar"
            disabled={saving}
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={21} />
          </button>
        </header>

        {/* FORMULARIO */}

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-6 overflow-y-auto p-5">
            <fieldset disabled={saving} className="space-y-6">
              {/* DATOS PERSONALES */}

              <section>
                <h3 className="mb-4 text-sm font-semibold text-slate-800">
                  Datos del interesado
                </h3>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="sm:col-span-2">
                    <span className={labelClass}>Nombre y apellido *</span>

                    <input
                      required
                      maxLength={120}
                      value={data.name}
                      onChange={(event) =>
                        updateField("name", event.target.value)
                      }
                      placeholder="Nombre completo"
                      className={inputClass}
                    />
                  </label>

                  <label>
                    <span className={labelClass}>Correo electrónico</span>

                    <input
                      type="email"
                      maxLength={200}
                      value={data.email}
                      onChange={(event) =>
                        updateField("email", event.target.value)
                      }
                      placeholder="cliente@email.com"
                      className={inputClass}
                    />
                  </label>

                  <label>
                    <span className={labelClass}>Teléfono</span>

                    <input
                      type="tel"
                      maxLength={40}
                      value={data.phone}
                      onChange={(event) =>
                        updateField("phone", event.target.value)
                      }
                      placeholder="+54 9 11..."
                      className={inputClass}
                    />
                  </label>
                </div>

                <p className="mt-2 text-xs text-slate-400">
                  Es obligatorio ingresar al menos un teléfono o correo
                  electrónico.
                </p>
              </section>

              {/* INFORMACIÓN DE LA CONSULTA */}

              <section className="border-t border-slate-200 pt-5">
                <h3 className="mb-4 text-sm font-semibold text-slate-800">
                  Información de la consulta
                </h3>

                <div className="grid gap-4 sm:grid-cols-3">
                  <label>
                    <span className={labelClass}>Tipo</span>

                    <select
                      value={data.type}
                      onChange={(event) => {
                        const type = event.target.value as ContactType;

                        setData((previous) => ({
                          ...previous,
                          type,
                          propertyId:
                            type === "general" ? null : previous.propertyId,
                          propertyTitle:
                            type === "general" ? "" : previous.propertyTitle,
                        }));
                      }}
                      className={inputClass}
                    >
                      {Object.entries(CONTACT_TYPE_LABELS).map(
                        ([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ),
                      )}
                    </select>
                  </label>

                  <label>
                    <span className={labelClass}>Origen</span>

                    <select
                      value={data.source}
                      onChange={(event) =>
                        updateField(
                          "source",
                          event.target.value as ContactSource,
                        )
                      }
                      className={inputClass}
                    >
                      {Object.entries(CONTACT_SOURCE_LABELS).map(
                        ([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ),
                      )}
                    </select>
                  </label>

                  <label>
                    <span className={labelClass}>Prioridad</span>

                    <select
                      value={data.priority}
                      onChange={(event) =>
                        updateField(
                          "priority",
                          event.target.value as ContactPriority,
                        )
                      }
                      className={inputClass}
                    >
                      {Object.entries(CONTACT_PRIORITY_LABELS).map(
                        ([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ),
                      )}
                    </select>
                  </label>
                </div>
              </section>

              {/* PROPIEDAD RELACIONADA */}

              {data.type !== "general" && (
                <section className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                    <Building2 size={17} className="text-blue-600" />
                    Propiedad relacionada
                  </h3>

                  {data.propertyId ? (
                    <div className="flex items-center justify-between gap-3 rounded-lg border border-blue-200 bg-blue-50 p-3">
                      <div>
                        <p className="text-xs font-semibold text-blue-700">
                          Propiedad seleccionada
                        </p>

                        <p className="mt-1 text-sm text-slate-700">
                          {data.propertyTitle}
                        </p>
                      </div>

                      <button
                        type="button"
                        aria-label="Quitar propiedad"
                        onClick={() =>
                          setData((previous) => ({
                            ...previous,
                            propertyId: null,
                            propertyTitle: "",
                          }))
                        }
                        className="rounded-md p-2 text-slate-500 hover:bg-blue-100"
                      >
                        <X size={17} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="relative">
                        <Search
                          size={16}
                          className="absolute left-3 top-3 text-slate-400"
                        />

                        <input
                          value={propertySearch}
                          onChange={(event) =>
                            setPropertySearch(event.target.value)
                          }
                          placeholder="Buscar propiedad..."
                          className={`${inputClass} pl-9`}
                        />
                      </div>

                      <div className="max-h-48 space-y-1 overflow-y-auto">
                        {loadingProperties ? (
                          <div className="flex justify-center p-4">
                            <LoaderCircle
                              size={20}
                              className="animate-spin text-blue-600"
                            />
                          </div>
                        ) : propertyError ? (
                          <p className="p-3 text-xs text-red-600">
                            {propertyError}
                          </p>
                        ) : properties.length === 0 ? (
                          <p className="p-3 text-center text-xs text-slate-500">
                            No se encontraron propiedades.
                          </p>
                        ) : (
                          properties.map((property) => (
                            <button
                              type="button"
                              key={property._id}
                              onClick={() => selectProperty(property)}
                              className="flex w-full items-center gap-3 rounded-lg border border-transparent bg-white p-3 text-left hover:border-blue-200 hover:bg-blue-50"
                            >
                              <Building2
                                size={19}
                                className="shrink-0 text-slate-400"
                              />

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
                    </>
                  )}
                </section>
              )}

              {/* MENSAJE */}

              <label className="block">
                <span className={labelClass}>Mensaje de la consulta *</span>

                <textarea
                  required
                  minLength={5}
                  maxLength={5000}
                  value={data.message}
                  onChange={(event) =>
                    updateField("message", event.target.value)
                  }
                  placeholder="¿Qué necesita el cliente?"
                  className={textareaClass}
                />
              </label>

              {/* OBSERVACIONES */}

              <label className="block">
                <span className={labelClass}>Observaciones internas</span>

                <textarea
                  maxLength={10000}
                  value={data.internalNotes}
                  onChange={(event) =>
                    updateField("internalNotes", event.target.value)
                  }
                  placeholder="Información adicional para la inmobiliaria..."
                  className={textareaClass}
                />
              </label>
            </fieldset>

            {error && (
              <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                <AlertCircle size={17} className="shrink-0" />

                {error}
              </div>
            )}
          </div>

          {/* ACCIONES */}

          <footer className="flex justify-end gap-3 border-t border-slate-200 bg-white px-5 py-4">
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <Save size={16} />
              )}

              {saving ? "Guardando..." : "Registrar consulta"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}
