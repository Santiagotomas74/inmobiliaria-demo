"use client";

import { useState, type FormEvent } from "react";

import Link from "next/link";

import {
  X,
  UserRound,
  Mail,
  Phone,
  MessageCircle,
  Building2,
  CalendarDays,
  Save,
  LoaderCircle,
  CalendarPlus,
  Trash2,
  AlertCircle,
  ExternalLink,
  ClipboardList,
} from "lucide-react";

import { toast } from "sonner";

import { updateContact, deleteContact } from "@/services/contactService";

import type { Contact, ContactStatus, ContactPriority } from "@/types/contact";

import {
  CONTACT_STATUS_LABELS,
  CONTACT_STATUS_STYLES,
  CONTACT_PRIORITY_LABELS,
  CONTACT_SOURCE_LABELS,
  CONTACT_TYPE_LABELS,
  formatContactDate,
  toLocalDateTime,
  getWhatsAppUrl,
  inputClass,
  labelClass,
  textareaClass,
} from "./contactUtils";

type Props = {
  contact: Contact;

  onClose: () => void;

  onUpdated: (contact: Contact) => void;

  onDeleted: () => void;

  onSchedule: (contact: Contact) => void;
};

export default function ContactDetail({
  contact,
  onClose,
  onUpdated,
  onDeleted,
  onSchedule,
}: Props) {
  const [name, setName] = useState(contact.name);

  const [email, setEmail] = useState(contact.email);

  const [phone, setPhone] = useState(contact.phone);

  const [status, setStatus] = useState<ContactStatus>(contact.status);

  const [priority, setPriority] = useState<ContactPriority>(contact.priority);

  const [internalNotes, setInternalNotes] = useState(contact.internalNotes);

  const [followUpAt, setFollowUpAt] = useState(
    toLocalDateTime(contact.followUpAt),
  );

  const [saving, setSaving] = useState(false);

  const [deleting, setDeleting] = useState(false);

  const [error, setError] = useState("");

  const busy = saving || deleting;

  const whatsappUrl = getWhatsAppUrl(
    phone,
    `Hola ${name}, nos comunicamos desde la inmobiliaria por tu consulta.`,
  );

  /* ========================================= */
  /* GUARDAR CAMBIOS                          */
  /* ========================================= */

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (busy) return;

    try {
      setSaving(true);

      setError("");

      const updatedContact = await updateContact(contact._id, {
        name: name.trim(),

        email: email.trim(),

        phone: phone.trim(),

        status,

        priority,

        internalNotes: internalNotes.trim(),

        followUpAt: followUpAt ? new Date(followUpAt).toISOString() : null,

        isRead: true,
      });

      toast.success("Consulta actualizada correctamente");

      onUpdated(updatedContact);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "No se pudo actualizar la consulta";

      setError(message);

      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  /* ========================================= */
  /* ELIMINAR CONSULTA                         */
  /* ========================================= */

  async function handleDelete() {
    if (busy) return;

    const confirmed = window.confirm(
      "¿Estás seguro de que querés eliminar esta consulta? Esta acción no se puede deshacer.",
    );

    if (!confirmed) return;

    try {
      setDeleting(true);

      await deleteContact(contact._id);

      toast.success("Consulta eliminada correctamente");

      onDeleted();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "No se pudo eliminar la consulta",
      );
    } finally {
      setDeleting(false);
    }
  }
  /* ========================================= */
  /* AGENDAR VISITA                            */
  /* ========================================= */

  function handleSchedule() {
    if (busy) return;

    const hasUnsavedChanges =
      name.trim() !== contact.name ||
      email.trim() !== contact.email ||
      phone.trim() !== contact.phone ||
      status !== contact.status ||
      priority !== contact.priority ||
      internalNotes.trim() !== contact.internalNotes ||
      followUpAt !== toLocalDateTime(contact.followUpAt);

    if (hasUnsavedChanges) {
      toast.warning(
        "Guardá los cambios de la consulta antes de agendar una visita.",
      );

      return;
    }

    onSchedule(contact);
  }

  /* ========================================= */
  /* RENDERIZADO                               */
  /* ========================================= */

  return (
    <div className="fixed inset-0 z-[1000] flex justify-end bg-slate-950/40 backdrop-blur-[2px]">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-detail-title"
        className="flex h-dvh w-full max-w-xl flex-col bg-white shadow-2xl"
      >
        {/* ENCABEZADO */}

        <header className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <ClipboardList size={23} />
            </div>

            <div>
              <h2
                id="contact-detail-title"
                className="text-lg font-bold text-slate-900"
              >
                Detalle de consulta
              </h2>

              <p className="text-xs text-slate-500">
                Información y seguimiento del cliente
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Cerrar"
            disabled={busy}
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={22} />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-6 overflow-y-auto p-5">
            {/* CLIENTE */}

            <section className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                  <UserRound size={25} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="break-words text-base font-bold text-slate-900">
                    {contact.name}
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    {CONTACT_TYPE_LABELS[contact.type]}
                  </p>

                  <span
                    className={`mt-2 inline-flex rounded-md px-2 py-1 text-[11px] font-semibold ${
                      CONTACT_STATUS_STYLES[contact.status]
                    }`}
                  >
                    {CONTACT_STATUS_LABELS[contact.status]}
                  </span>
                </div>
              </div>

              <div className="mt-4 space-y-3 border-t border-slate-200 pt-4 text-sm text-slate-600">
                <div className="flex items-center gap-2">
                  <Mail size={16} className="shrink-0" />

                  <span className="break-all">
                    {contact.email || "Sin correo registrado"}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Phone size={16} />

                  {contact.phone || "Sin teléfono registrado"}
                </div>

                <div className="flex items-center gap-2">
                  <CalendarDays size={16} />

                  {formatContactDate(contact.createdAt)}
                </div>
              </div>

              {/* CONTACTO DIRECTO */}

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleSchedule}
                  className="
    flex items-center gap-2 rounded-lg
    bg-blue-600 px-3 py-2.5 text-xs
    font-semibold text-white
    transition-colors hover:bg-blue-700
    disabled:opacity-50
  "
                >
                  <CalendarPlus size={16} />

                  {contact.propertyId ? "Agendar visita" : "Agendar reunión"}
                </button>
                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <MessageCircle size={16} />
                    WhatsApp
                  </a>
                )}

                {email && (
                  <a
                    href={`mailto:${encodeURIComponent(email)}`}
                    className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                  >
                    <Mail size={16} />
                    Enviar correo
                  </a>
                )}

                {phone && (
                  <a
                    href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                    className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                  >
                    <Phone size={15} />
                    Llamar
                  </a>
                )}
              </div>
            </section>

            {/* PROPIEDAD */}

            {contact.propertyTitle && (
              <section className="rounded-xl border border-blue-100 bg-blue-50/50 p-4">
                <h3 className="flex items-center gap-2 text-xs font-semibold text-blue-700">
                  <Building2 size={17} />
                  Propiedad relacionada
                </h3>

                <p className="mt-2 text-sm font-semibold text-slate-800">
                  {contact.propertyTitle}
                </p>

                {contact.propertyId && (
                  <Link
                    href={`/admin/propiedades/${contact.propertyId}/editar`}
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline"
                  >
                    Ver propiedad
                    <ExternalLink size={13} />
                  </Link>
                )}
              </section>
            )}

            {/* MENSAJE */}

            <section>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-800">
                  Mensaje recibido
                </h3>

                <span className="rounded-md bg-slate-100 px-2 py-1 text-[11px] text-slate-600">
                  {CONTACT_SOURCE_LABELS[contact.source]}
                </span>
              </div>

              <div className="whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
                {contact.message}
              </div>
            </section>

            {/* GESTIÓN */}

            <fieldset
              disabled={busy}
              className="space-y-5 border-t border-slate-200 pt-5"
            >
              <h3 className="text-sm font-semibold text-slate-800">
                Datos de contacto
              </h3>

              <label className="block">
                <span className={labelClass}>Nombre y apellido</span>

                <input
                  required
                  maxLength={120}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className={inputClass}
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label>
                  <span className={labelClass}>Correo electrónico</span>

                  <input
                    type="email"
                    maxLength={200}
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className={inputClass}
                  />
                </label>

                <label>
                  <span className={labelClass}>Teléfono</span>

                  <input
                    type="tel"
                    maxLength={40}
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    className={inputClass}
                  />
                </label>
              </div>

              <h3 className="border-t border-slate-200 pt-5 text-sm font-semibold text-slate-800">
                Gestión y seguimiento
              </h3>

              <div className="grid gap-4 sm:grid-cols-2">
                <label>
                  <span className={labelClass}>Estado</span>

                  <select
                    value={status}
                    onChange={(event) =>
                      setStatus(event.target.value as ContactStatus)
                    }
                    className={inputClass}
                  >
                    {Object.entries(CONTACT_STATUS_LABELS).map(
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
                    value={priority}
                    onChange={(event) =>
                      setPriority(event.target.value as ContactPriority)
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

              <label className="block">
                <span className={labelClass}>Próximo seguimiento</span>

                <input
                  type="datetime-local"
                  value={followUpAt}
                  onChange={(event) => setFollowUpAt(event.target.value)}
                  className={inputClass}
                />

                <p className="mt-1.5 text-xs text-slate-400">
                  Programá una fecha para volver a comunicarte con el
                  interesado.
                </p>
              </label>

              {contact.contactedAt && (
                <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
                  Primer contacto registrado:{" "}
                  <strong className="text-slate-700">
                    {formatContactDate(contact.contactedAt)}
                  </strong>
                </div>
              )}

              <label className="block">
                <span className={labelClass}>Observaciones internas</span>

                <textarea
                  maxLength={10000}
                  value={internalNotes}
                  onChange={(event) => setInternalNotes(event.target.value)}
                  placeholder="Agregá notas sobre el seguimiento del cliente..."
                  className={`${textareaClass} min-h-[150px]`}
                />

                <p className="mt-1.5 text-xs text-slate-400">
                  Estas observaciones son de uso administrativo.
                </p>
              </label>
            </fieldset>

            {error && (
              <div className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-xs text-red-700">
                <AlertCircle size={17} className="shrink-0" />

                {error}
              </div>
            )}
          </div>

          {/* ACCIONES */}

          <footer className="flex items-center justify-between gap-3 border-t border-slate-200 bg-white px-5 py-4">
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
          </footer>
        </form>
      </section>
    </div>
  );
}
