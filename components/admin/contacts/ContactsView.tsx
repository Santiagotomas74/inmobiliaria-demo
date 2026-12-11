"use client";

import { useCallback, useEffect, useState } from "react";

import { useRouter, useSearchParams } from "next/navigation";

import {
  MessageSquare,
  MessageCircle,
  Plus,
  Search,
  Clock3,
  PhoneCall,
  CheckCircle2,
  Mail,
  Eye,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Filter,
  RotateCcw,
  Inbox,
  Trash2,
  CalendarClock,
} from "lucide-react";

import { toast } from "sonner";
import AgendaEventForm from "@/components/admin/agenda/AgendaEventForm";

import { getTodayDateKey } from "@/components/admin/agenda/agendaUtils";

import type { AgendaEvent } from "@/types/agenda";
import {
  getContacts,
  getContactById,
  markContactAsRead,
  deleteContact,
} from "@/services/contactService";

import type {
  Contact,
  ContactFilters,
  ContactStats,
  ContactStatus,
  ContactSource,
  ContactPriority,
  ContactType,
} from "@/types/contact";

import type { Pagination } from "@/types/property";

import ContactForm from "./ContactForm";
import ContactDetail from "./ContactDetail";

import {
  CONTACT_STATUS_LABELS,
  CONTACT_STATUS_STYLES,
  CONTACT_TYPE_LABELS,
  CONTACT_SOURCE_LABELS,
  CONTACT_PRIORITY_LABELS,
  CONTACT_PRIORITY_STYLES,
  formatContactDate,
  getWhatsAppUrl,
  inputClass,
} from "./contactUtils";

/* ========================================= */
/* ESTADOS INICIALES                         */
/* ========================================= */

const INITIAL_STATS: ContactStats = {
  total: 0,
  pending: 0,
  contacted: 0,
  following: 0,
  completed: 0,
  discarded: 0,
  unread: 0,
};

const INITIAL_PAGINATION: Pagination = {
  page: 1,
  limit: 12,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
};

const INITIAL_FILTERS: ContactFilters = {
  page: 1,
  limit: 12,
};

/* ========================================= */
/* COMPONENTE PRINCIPAL                      */
/* ========================================= */

export default function ContactsView() {
  const router = useRouter();

  const searchParams = useSearchParams();

  const contactIdFromUrl = searchParams.get("id");

  const [contacts, setContacts] = useState<Contact[]>([]);

  const [stats, setStats] = useState<ContactStats>(INITIAL_STATS);

  const [pagination, setPagination] = useState<Pagination>(INITIAL_PAGINATION);

  const [filters, setFilters] = useState<ContactFilters>(INITIAL_FILTERS);

  const [search, setSearch] = useState("");

  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);

  const [showCreate, setShowCreate] = useState(false);

  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [schedulingContact, setSchedulingContact] = useState<Contact | null>(
    null,
  );

  const [scheduleDate, setScheduleDate] = useState("");

  const [deletingId, setDeletingId] = useState<string | null>(null);

  /* ========================================= */
  /* DEBOUNCE DEL BUSCADOR                     */
  /* ========================================= */

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 350);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [search]);

  /* ========================================= */
  /* OBTENER CONSULTAS                         */
  /* ========================================= */

  useEffect(() => {
    const controller = new AbortController();

    async function loadContacts() {
      try {
        setLoading(true);

        setError("");

        const response = await getContacts(
          {
            ...filters,
            search: debouncedSearch || undefined,
          },
          controller.signal,
        );

        if (controller.signal.aborted) return;

        if (
          response.pagination.page > Math.max(1, response.pagination.totalPages)
        ) {
          setFilters((previous) => ({
            ...previous,
            page: Math.max(1, response.pagination.totalPages),
          }));

          return;
        }

        setContacts(response.data);

        setStats(response.stats);

        setPagination(response.pagination);
      } catch (error) {
        if (controller.signal.aborted) return;

        setError(
          error instanceof Error
            ? error.message
            : "No se pudieron cargar las consultas",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadContacts();

    return () => {
      controller.abort();
    };
  }, [filters, debouncedSearch, refreshKey]);

  /* ========================================= */
  /* ACTUALIZAR FILTROS                        */
  /* ========================================= */

  function updateFilter<K extends keyof ContactFilters>(
    key: K,
    value: ContactFilters[K],
  ) {
    setFilters((previous) => ({
      ...previous,
      [key]: value,
      page: 1,
    }));
  }

  function resetFilters() {
    setSearch("");

    setDebouncedSearch("");

    setFilters(INITIAL_FILTERS);
  }

  const refreshContacts = useCallback(() => {
    setRefreshKey((previous) => previous + 1);
  }, []);
  /* ========================================= */
  /* ABRIR DETALLE                            */
  /* ========================================= */

  const openContact = useCallback(
    (contact: Contact) => {
      setSelectedContact(contact);

      if (!contact.isRead) {
        void markContactAsRead(contact._id)
          .then((updatedContact) => {
            setSelectedContact((previous) =>
              previous?._id === updatedContact._id
                ? {
                    ...previous,

                    isRead: true,
                  }
                : previous,
            );

            refreshContacts();
          })
          .catch(() => {
            toast.error("No se pudo marcar la consulta como leída");
          });
      }
    },
    [refreshContacts],
  );

  /* ========================================= */
  /* ABRIR CONSULTA DESDE NOTIFICACIÓN         */
  /* ========================================= */

  useEffect(() => {
    if (!contactIdFromUrl) {
      return;
    }

    const controller = new AbortController();

    async function loadContactFromNotification() {
      try {
        const contact = await getContactById(
          contactIdFromUrl!,
          controller.signal,
        );

        if (controller.signal.aborted) {
          return;
        }

        setShowCreate(false);

        setSchedulingContact(null);

        setScheduleDate("");

        openContact(contact);
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        toast.error(
          error instanceof Error
            ? error.message
            : "No se pudo abrir la consulta",
        );
      } finally {
        if (!controller.signal.aborted) {
          router.replace("/admin/consultas", {
            scroll: false,
          });
        }
      }
    }

    void loadContactFromNotification();

    return () => {
      controller.abort();
    };
  }, [contactIdFromUrl, openContact, router]);

  /* ========================================= */
  /* ELIMINAR CONSULTA                         */
  /* ========================================= */

  async function handleDelete(contact: Contact) {
    if (deletingId) return;

    const confirmed = window.confirm(
      `¿Querés eliminar la consulta de ${contact.name}?`,
    );

    if (!confirmed) return;

    try {
      setDeletingId(contact._id);

      await deleteContact(contact._id);

      toast.success("Consulta eliminada correctamente");

      refreshContacts();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "No se pudo eliminar la consulta",
      );
    } finally {
      setDeletingId(null);
    }
  }

  /* ========================================= */
  /* AGENDAR COMPROMISO DESDE CONSULTA         */
  /* ========================================= */

  function handleScheduleContact(contact: Contact) {
    setScheduleDate(getTodayDateKey());

    setSchedulingContact(contact);
  }

  /* ========================================= */
  /* CERRAR FORMULARIO DE AGENDA               */
  /* ========================================= */

  function handleCloseSchedule() {
    setSchedulingContact(null);

    setScheduleDate("");
  }

  /* ========================================= */
  /* COMPROMISO REGISTRADO                     */
  /* ========================================= */

  function handleScheduleSaved(event: AgendaEvent) {
    setSchedulingContact(null);

    setScheduleDate("");

    refreshContacts();

    // El compromiso ya fue guardado por AgendaEventForm.
    // No es necesario realizar otra petición POST.

    console.info("Compromiso vinculado a consulta:", event._id);
  }

  /* ========================================= */
  /* TARJETAS DE ESTADÍSTICAS                  */
  /* ========================================= */

  const cards = [
    {
      title: "Consultas totales",
      value: stats.total,
      icon: MessageSquare,
      style: "bg-blue-50 text-blue-600",
    },
    {
      title: "Pendientes",
      value: stats.pending,
      icon: Clock3,
      style: "bg-amber-50 text-amber-600",
    },
    {
      title: "Contactadas",
      value: stats.contacted,
      icon: PhoneCall,
      style: "bg-blue-50 text-blue-600",
    },
    {
      title: "En seguimiento",
      value: stats.following,
      icon: CalendarClock,
      style: "bg-purple-50 text-purple-600",
    },
    {
      title: "Finalizadas",
      value: stats.completed,
      icon: CheckCircle2,
      style: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Sin leer",
      value: stats.unread,
      icon: Mail,
      style: "bg-red-50 text-red-600",
    },
  ];

  const hasFilters =
    Boolean(search) ||
    filters.status !== undefined ||
    filters.type !== undefined ||
    filters.source !== undefined ||
    filters.priority !== undefined ||
    filters.isRead !== undefined;

  /* ========================================= */
  /* RENDERIZADO                               */
  /* ========================================= */

  return (
    <div className="space-y-5">
      {/* ENCABEZADO */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-blue-600">
            <MessageSquare size={25} />
          </div>

          <div>
            <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
              Consultas
            </h1>

            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              Gestioná las consultas y el seguimiento de potenciales clientes.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-xs font-semibold text-white shadow-sm hover:bg-blue-700"
        >
          <Plus size={17} />
          Nueva consulta
        </button>
      </div>

      {/* ESTADÍSTICAS */}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-6">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4"
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${card.style}`}
              >
                <Icon size={20} />
              </div>

              <div className="min-w-0">
                <p className="text-[11px] font-medium text-slate-500">
                  {card.title}
                </p>

                <p className="mt-0.5 text-xl font-bold text-slate-900">
                  {card.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* FILTROS */}

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <Filter size={17} className="text-slate-500" />
            Filtros de consultas
          </h2>

          <div className="flex items-center gap-4">
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-blue-600"
              >
                <RotateCcw size={14} />
                Limpiar filtros
              </button>
            )}

            <button
              type="button"
              disabled={loading}
              onClick={refreshContacts}
              className="flex items-center gap-1.5 text-xs font-semibold text-blue-600 disabled:opacity-50"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
              Actualizar
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
          {/* BUSCADOR */}

          <div className="relative sm:col-span-2">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              value={search}
              maxLength={150}
              onChange={(event) => {
                setSearch(event.target.value);

                setFilters((previous) => ({
                  ...previous,
                  page: 1,
                }));
              }}
              placeholder="Buscar cliente o propiedad..."
              className={`${inputClass} pl-10 text-xs`}
            />
          </div>

          {/* ESTADO */}

          <select
            aria-label="Estado"
            value={filters.status ?? ""}
            onChange={(event) =>
              updateFilter(
                "status",
                (event.target.value as ContactStatus) || undefined,
              )
            }
            className={`${inputClass} text-xs`}
          >
            <option value="">Todos los estados</option>

            {Object.entries(CONTACT_STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>

          {/* TIPO */}

          <select
            aria-label="Tipo de consulta"
            value={filters.type ?? ""}
            onChange={(event) =>
              updateFilter(
                "type",
                (event.target.value as ContactType) || undefined,
              )
            }
            className={`${inputClass} text-xs`}
          >
            <option value="">Todos los tipos</option>

            {Object.entries(CONTACT_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>

          {/* ORIGEN */}

          <select
            aria-label="Origen"
            value={filters.source ?? ""}
            onChange={(event) =>
              updateFilter(
                "source",
                (event.target.value as ContactSource) || undefined,
              )
            }
            className={`${inputClass} text-xs`}
          >
            <option value="">Todos los orígenes</option>

            {Object.entries(CONTACT_SOURCE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>

          {/* PRIORIDAD */}

          <select
            aria-label="Prioridad"
            value={filters.priority ?? ""}
            onChange={(event) =>
              updateFilter(
                "priority",
                (event.target.value as ContactPriority) || undefined,
              )
            }
            className={`${inputClass} text-xs`}
          >
            <option value="">Todas las prioridades</option>

            {Object.entries(CONTACT_PRIORITY_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>

          {/* LECTURA */}

          <select
            aria-label="Estado de lectura"
            value={filters.isRead === undefined ? "" : String(filters.isRead)}
            onChange={(event) =>
              updateFilter(
                "isRead",
                event.target.value === ""
                  ? undefined
                  : event.target.value === "true",
              )
            }
            className={`${inputClass} text-xs`}
          >
            <option value="">Todas las consultas</option>

            <option value="false">Sin leer</option>

            <option value="true">Leídas</option>
          </select>
        </div>
      </section>

      {/* LISTADO */}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-800">
              Listado de consultas
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              {pagination.total} consultas encontradas
            </p>
          </div>

          {stats.unread > 0 && (
            <button
              type="button"
              onClick={() => updateFilter("isRead", false)}
              className="flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
            >
              <Mail size={15} />
              {stats.unread} sin leer
            </button>
          )}
        </header>

        {/* CARGANDO */}

        {loading ? (
          <div className="flex min-h-[320px] flex-col items-center justify-center gap-3">
            <LoaderCircle size={30} className="animate-spin text-blue-600" />

            <p className="text-sm text-slate-500">Cargando consultas...</p>
          </div>
        ) : error ? (
          /* ERROR */

          <div className="flex min-h-[320px] flex-col items-center justify-center p-6 text-center">
            <AlertCircle size={35} className="text-red-500" />

            <h3 className="mt-3 text-sm font-semibold text-slate-800">
              No se pudieron cargar las consultas
            </h3>

            <p className="mt-2 text-xs text-slate-500">{error}</p>

            <button
              type="button"
              onClick={refreshContacts}
              className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Reintentar
            </button>
          </div>
        ) : contacts.length === 0 ? (
          /* SIN RESULTADOS */

          <div className="flex min-h-[320px] flex-col items-center justify-center p-6 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <Inbox size={32} />
            </div>

            <h3 className="mt-4 text-base font-semibold text-slate-800">
              No se encontraron consultas
            </h3>

            <p className="mt-2 max-w-sm text-sm text-slate-500">
              {hasFilters
                ? "Probá modificando los filtros de búsqueda."
                : "Las consultas recibidas aparecerán en esta sección."}
            </p>

            <button
              type="button"
              onClick={hasFilters ? resetFilters : () => setShowCreate(true)}
              className="mt-5 flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white"
            >
              {hasFilters ? <RotateCcw size={15} /> : <Plus size={15} />}

              {hasFilters ? "Limpiar filtros" : "Registrar consulta"}
            </button>
          </div>
        ) : (
          /* TABLA */

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  {[
                    "Cliente",
                    "Consulta",
                    "Origen",
                    "Estado",
                    "Prioridad",
                    "Fecha",
                    "Acciones",
                  ].map((title) => (
                    <th
                      key={title}
                      className="whitespace-nowrap px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500"
                    >
                      {title}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {contacts.map((contact) => {
                  const whatsappUrl = getWhatsAppUrl(
                    contact.phone,
                    `Hola ${contact.name}, nos comunicamos desde la inmobiliaria por tu consulta.`,
                  );

                  return (
                    <tr
                      key={contact._id}
                      className={`transition-colors hover:bg-slate-50 ${
                        !contact.isRead ? "bg-blue-50/40" : ""
                      }`}
                    >
                      {/* CLIENTE */}

                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                            {contact.name
                              .trim()
                              .split(/\s+/)
                              .slice(0, 2)
                              .map((part) => part[0])
                              .join("")
                              .toUpperCase()}

                            {!contact.isRead && (
                              <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-white bg-blue-600" />
                            )}
                          </div>

                          <div className="min-w-0 max-w-[200px]">
                            <button
                              type="button"
                              onClick={() => openContact(contact)}
                              className="block max-w-full truncate text-left text-xs font-semibold text-slate-800 hover:text-blue-600"
                            >
                              {contact.name}
                            </button>

                            <p className="mt-1 truncate text-[11px] text-slate-500">
                              {contact.email || "Sin correo electrónico"}
                            </p>

                            <p className="mt-0.5 text-[11px] text-slate-500">
                              {contact.phone || "Sin teléfono"}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* CONSULTA */}

                      <td className="px-4 py-4">
                        <p className="text-xs font-semibold text-slate-700">
                          {CONTACT_TYPE_LABELS[contact.type]}
                        </p>

                        {contact.propertyTitle && (
                          <p className="mt-1 max-w-[210px] truncate text-[11px] text-blue-600">
                            {contact.propertyTitle}
                          </p>
                        )}

                        <p className="mt-1 max-w-[210px] truncate text-[11px] text-slate-500">
                          {contact.message}
                        </p>
                      </td>

                      {/* ORIGEN */}

                      <td className="px-4 py-4 text-xs text-slate-600">
                        {CONTACT_SOURCE_LABELS[contact.source]}
                      </td>

                      {/* ESTADO */}

                      <td className="px-4 py-4">
                        <span
                          className={`whitespace-nowrap rounded-md px-2.5 py-1.5 text-[11px] font-semibold ${
                            CONTACT_STATUS_STYLES[contact.status]
                          }`}
                        >
                          {CONTACT_STATUS_LABELS[contact.status]}
                        </span>
                      </td>

                      {/* PRIORIDAD */}

                      <td className="px-4 py-4">
                        <span
                          className={`rounded-md px-2.5 py-1.5 text-[11px] font-semibold ${
                            CONTACT_PRIORITY_STYLES[contact.priority]
                          }`}
                        >
                          {CONTACT_PRIORITY_LABELS[contact.priority]}
                        </span>
                      </td>

                      {/* FECHA */}

                      <td className="px-4 py-4">
                        <p className="whitespace-nowrap text-[11px] text-slate-600">
                          {formatContactDate(contact.createdAt)}
                        </p>

                        {contact.followUpAt && (
                          <p className="mt-1 flex items-center gap-1 whitespace-nowrap text-[10px] text-purple-600">
                            <CalendarClock size={12} />

                            {formatContactDate(contact.followUpAt)}
                          </p>
                        )}
                      </td>

                      {/* ACCIONES */}

                      <td className="px-4 py-4">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            title="Ver consulta"
                            aria-label="Ver consulta"
                            onClick={() => openContact(contact)}
                            className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                          >
                            <Eye size={17} />
                          </button>

                          {whatsappUrl && (
                            <a
                              href={whatsappUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Contactar por WhatsApp"
                              aria-label="Contactar por WhatsApp"
                              className="rounded-lg p-2 text-emerald-600 hover:bg-emerald-50"
                            >
                              <MessageCircle size={17} />
                            </a>
                          )}

                          {contact.email && (
                            <a
                              href={`mailto:${encodeURIComponent(
                                contact.email,
                              )}`}
                              title="Enviar correo"
                              aria-label="Enviar correo"
                              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                            >
                              <Mail size={17} />
                            </a>
                          )}

                          <button
                            type="button"
                            title="Eliminar consulta"
                            aria-label="Eliminar consulta"
                            disabled={deletingId !== null}
                            onClick={() => void handleDelete(contact)}
                            className="rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:opacity-50"
                          >
                            {deletingId === contact._id ? (
                              <LoaderCircle
                                size={17}
                                className="animate-spin"
                              />
                            ) : (
                              <Trash2 size={17} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* PAGINACIÓN */}

        {!loading && !error && pagination.total > 0 && (
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-5 py-4">
            <p className="text-xs text-slate-500">
              Mostrando{" "}
              <strong className="text-slate-700">
                {(pagination.page - 1) * pagination.limit + 1}
                {" - "}
                {Math.min(pagination.page * pagination.limit, pagination.total)}
              </strong>{" "}
              de {pagination.total} consultas
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={!pagination.hasPreviousPage}
                onClick={() =>
                  setFilters((previous) => ({
                    ...previous,
                    page: Math.max(1, pagination.page - 1),
                  }))
                }
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft size={17} />
              </button>

              <span className="text-xs font-medium text-slate-600">
                Página {pagination.page} de {pagination.totalPages}
              </span>

              <button
                type="button"
                disabled={!pagination.hasNextPage}
                onClick={() =>
                  setFilters((previous) => ({
                    ...previous,
                    page: pagination.page + 1,
                  }))
                }
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </footer>
        )}
      </section>

      {/* MODAL DE CREACIÓN */}
      {/* MODAL DE CREACIÓN */}

      {showCreate && (
        <ContactForm
          onClose={() => setShowCreate(false)}
          onSuccess={() => {
            setShowCreate(false);

            resetFilters();

            refreshContacts();
          }}
        />
      )}

      {/* PANEL DE DETALLE */}

      {selectedContact && !schedulingContact && (
        <ContactDetail
          key={selectedContact._id}
          contact={selectedContact}
          onClose={() => setSelectedContact(null)}
          onUpdated={(contact) => {
            setSelectedContact(contact);

            refreshContacts();
          }}
          onDeleted={() => {
            setSelectedContact(null);

            refreshContacts();
          }}
          onSchedule={handleScheduleContact}
        />
      )}

      {/* AGENDAR COMPROMISO DESDE CONSULTA */}

      {schedulingContact && scheduleDate && (
        <AgendaEventForm
          key={`contact-${schedulingContact._id}`}
          selectedDate={scheduleDate}
          contact={schedulingContact}
          onClose={handleCloseSchedule}
          onSaved={handleScheduleSaved}
        />
      )}
    </div>
  );
}
