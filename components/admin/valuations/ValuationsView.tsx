"use client";

import { useCallback, useEffect, useState } from "react";

import { useRouter, useSearchParams } from "next/navigation";

import {
  ClipboardList,
  Plus,
  Search,
  Clock3,
  PhoneCall,
  CalendarDays,
  Calculator,
  CheckCircle2,
  Mail,
  Eye,
  MessageCircle,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Filter,
  RotateCcw,
  Inbox,
  Trash2,
  MapPin,
  XCircle,
} from "lucide-react";

import { toast } from "sonner";

import {
  getValuations,
  getValuationById,
  markValuationAsRead,
  deleteValuation,
} from "@/services/valuationService";

import type {
  Valuation,
  ValuationFilters,
  ValuationStats,
  ValuationStatus,
  ValuationOperation,
} from "@/types/valuation";

import type { Pagination, PropertyType } from "@/types/property";

import ValuationForm from "./ValuationForm";
import ValuationDetail from "./ValuationDetail";

import {
  VALUATION_STATUS_LABELS,
  VALUATION_STATUS_STYLES,
  VALUATION_OPERATION_LABELS,
  PROPERTY_TYPE_LABELS,
  CONTACT_SOURCE_LABELS,
  formatContactDate,
  formatEstimatedValue,
  getWhatsAppUrl,
  inputClass,
} from "./valuationUtils";

/* ========================================= */
/* ESTADOS INICIALES                         */
/* ========================================= */

const INITIAL_STATS: ValuationStats = {
  total: 0,
  pending: 0,
  contacted: 0,
  scheduled: 0,
  evaluating: 0,
  completed: 0,
  cancelled: 0,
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

const INITIAL_FILTERS: ValuationFilters = {
  page: 1,
  limit: 12,
};

/* ========================================= */
/* COMPONENTE PRINCIPAL                      */
/* ========================================= */

export default function ValuationsView() {
  const router = useRouter();

  const searchParams = useSearchParams();

  const valuationIdFromUrl = searchParams.get("id");

  const [valuations, setValuations] = useState<Valuation[]>([]);

  const [stats, setStats] = useState<ValuationStats>(INITIAL_STATS);

  const [pagination, setPagination] = useState<Pagination>(INITIAL_PAGINATION);

  const [filters, setFilters] = useState<ValuationFilters>(INITIAL_FILTERS);

  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);

  const [showCreate, setShowCreate] = useState(false);

  const [selectedValuation, setSelectedValuation] = useState<Valuation | null>(
    null,
  );

  const [deletingId, setDeletingId] = useState<string | null>(null);

  /* ========================================= */
  /* DEBOUNCE DEL BUSCADOR                     */
  /* ========================================= */

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setFilters((previous) => {
        const nextSearch = search.trim() || undefined;

        if (previous.search === nextSearch) {
          return previous;
        }

        return {
          ...previous,
          search: nextSearch,
          page: 1,
        };
      });
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [search]);

  /* ========================================= */
  /* OBTENER TASACIONES                        */
  /* ========================================= */

  useEffect(() => {
    const controller = new AbortController();

    const timeout = window.setTimeout(async () => {
      try {
        setLoading(true);

        setError("");

        const response = await getValuations(filters, controller.signal);

        if (controller.signal.aborted) return;

        const lastPage = Math.max(1, response.pagination.totalPages);

        if (response.pagination.page > lastPage) {
          setFilters((previous) => ({
            ...previous,
            page: lastPage,
          }));

          return;
        }

        setValuations(response.data);

        setStats(response.stats);

        setPagination(response.pagination);
      } catch (error) {
        if (controller.signal.aborted) return;

        setError(
          error instanceof Error
            ? error.message
            : "No se pudieron cargar las tasaciones",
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
  }, [filters, refreshKey]);

  /* ========================================= */
  /* ACTUALIZAR FILTROS                        */
  /* ========================================= */

  function updateFilter<K extends keyof ValuationFilters>(
    key: K,
    value: ValuationFilters[K],
  ) {
    setFilters((previous) => ({
      ...previous,
      [key]: value,
      page: 1,
    }));
  }

  function resetFilters() {
    setSearch("");

    setFilters({
      ...INITIAL_FILTERS,
    });
  }

  const refreshValuations = useCallback(() => {
    setRefreshKey((previous) => previous + 1);
  }, []);

  /* ========================================= */
  /* ABRIR DETALLE                            */
  /* ========================================= */

  const openValuation = useCallback(
    (valuation: Valuation) => {
      setSelectedValuation(valuation);

      if (!valuation.isRead) {
        void markValuationAsRead(valuation._id)
          .then((updated) => {
            setSelectedValuation((previous) =>
              previous?._id === updated._id
                ? {
                    ...previous,

                    isRead: true,
                  }
                : previous,
            );

            refreshValuations();
          })
          .catch(() => {
            toast.error("No se pudo marcar la tasación como leída");
          });
      }
    },
    [refreshValuations],
  );

  /* ========================================= */
  /* ABRIR TASACIÓN DESDE NOTIFICACIÓN         */
  /* ========================================= */

  useEffect(() => {
    if (!valuationIdFromUrl) {
      return;
    }

    const controller = new AbortController();

    async function loadValuationFromNotification() {
      try {
        const valuation = await getValuationById(
          valuationIdFromUrl!,
          controller.signal,
        );

        if (controller.signal.aborted) {
          return;
        }

        setShowCreate(false);

        openValuation(valuation);
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        toast.error(
          error instanceof Error
            ? error.message
            : "No se pudo abrir la tasación",
        );
      } finally {
        if (!controller.signal.aborted) {
          router.replace("/admin/tasaciones", {
            scroll: false,
          });
        }
      }
    }

    void loadValuationFromNotification();

    return () => {
      controller.abort();
    };
  }, [valuationIdFromUrl, openValuation, router]);

  /* ========================================= */
  /* ELIMINAR TASACIÓN                         */
  /* ========================================= */

  async function handleDelete(valuation: Valuation) {
    if (deletingId) return;

    const confirmed = window.confirm(
      `¿Querés eliminar la tasación de ${valuation.name}?`,
    );

    if (!confirmed) return;

    try {
      setDeletingId(valuation._id);

      await deleteValuation(valuation._id);

      toast.success("Tasación eliminada correctamente");

      refreshValuations();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "No se pudo eliminar la tasación",
      );
    } finally {
      setDeletingId(null);
    }
  }

  /* ========================================= */
  /* TARJETAS DE ESTADÍSTICAS                  */
  /* ========================================= */

  const cards: {
    title: string;
    value: number;
    icon: typeof ClipboardList;
    style: string;
    status?: ValuationStatus;
  }[] = [
    {
      title: "Solicitudes totales",
      value: stats.total,
      icon: ClipboardList,
      style: "bg-blue-50 text-blue-600",
    },
    {
      title: "Pendientes",
      value: stats.pending,
      icon: Clock3,
      style: "bg-amber-50 text-amber-600",
      status: "pendiente",
    },
    {
      title: "Contactadas",
      value: stats.contacted,
      icon: PhoneCall,
      style: "bg-blue-50 text-blue-600",
      status: "contactada",
    },
    {
      title: "Visitas programadas",
      value: stats.scheduled,
      icon: CalendarDays,
      style: "bg-purple-50 text-purple-600",
      status: "visita_programada",
    },
    {
      title: "En evaluación",
      value: stats.evaluating,
      icon: Calculator,
      style: "bg-cyan-50 text-cyan-600",
      status: "en_evaluacion",
    },
    {
      title: "Completadas",
      value: stats.completed,
      icon: CheckCircle2,
      style: "bg-emerald-50 text-emerald-600",
      status: "completada",
    },
  ];

  const hasFilters =
    Boolean(search) ||
    filters.status !== undefined ||
    filters.propertyType !== undefined ||
    filters.operation !== undefined ||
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
            <ClipboardList size={25} />
          </div>

          <div>
            <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
              Tasaciones
            </h1>

            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              Gestioná las solicitudes de valoración y el seguimiento de
              inmuebles.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-xs font-semibold text-white shadow-sm hover:bg-blue-700"
        >
          <Plus size={17} />
          Nueva tasación
        </button>
      </div>

      {/* ESTADÍSTICAS */}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-6">
        {cards.map((card) => {
          const Icon = card.icon;

          const selected = filters.status === card.status;

          return (
            <button
              key={card.title}
              type="button"
              aria-pressed={selected}
              onClick={() => updateFilter("status", card.status)}
              className={`flex items-center gap-3 rounded-xl border bg-white p-3 text-left shadow-sm transition-colors sm:p-4 ${
                selected
                  ? "border-blue-300 ring-1 ring-blue-100"
                  : "border-slate-200 hover:border-blue-200"
              }`}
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
            </button>
          );
        })}
      </div>

      {/* INDICADORES ADICIONALES */}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => updateFilter("isRead", false)}
          className="flex items-center gap-2 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
        >
          <Mail size={15} />
          {stats.unread} sin leer
        </button>

        <button
          type="button"
          onClick={() => updateFilter("status", "cancelada")}
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
        >
          <XCircle size={15} />
          {stats.cancelled} canceladas
        </button>
      </div>

      {/* FILTROS */}

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <Filter size={17} className="text-slate-500" />
            Filtros de tasaciones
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
              onClick={refreshValuations}
              className="flex items-center gap-1.5 text-xs font-semibold text-blue-600 disabled:opacity-50"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
              Actualizar
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {/* BUSCADOR */}

          <div className="relative sm:col-span-2">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              maxLength={150}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar propietario o dirección..."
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
                (event.target.value as ValuationStatus) || undefined,
              )
            }
            className={`${inputClass} text-xs`}
          >
            <option value="">Todos los estados</option>

            {Object.entries(VALUATION_STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>

          {/* TIPO DE PROPIEDAD */}

          <select
            aria-label="Tipo de propiedad"
            value={filters.propertyType ?? ""}
            onChange={(event) =>
              updateFilter(
                "propertyType",
                (event.target.value as PropertyType) || undefined,
              )
            }
            className={`${inputClass} text-xs`}
          >
            <option value="">Todos los inmuebles</option>

            {Object.entries(PROPERTY_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>

          {/* OPERACIÓN */}

          <select
            aria-label="Operación"
            value={filters.operation ?? ""}
            onChange={(event) =>
              updateFilter(
                "operation",
                (event.target.value as ValuationOperation) || undefined,
              )
            }
            className={`${inputClass} text-xs`}
          >
            <option value="">Todas las operaciones</option>

            {Object.entries(VALUATION_OPERATION_LABELS).map(
              ([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ),
            )}
          </select>

          {/* ESTADO DE LECTURA */}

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
            <option value="">Todas las solicitudes</option>

            <option value="false">Sin leer</option>

            <option value="true">Leídas</option>
          </select>
        </div>
      </section>

      {/* LISTADO */}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <header className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-800">
              Listado de tasaciones
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              {pagination.total} solicitudes encontradas
            </p>
          </div>
        </header>

        {/* CARGANDO */}

        {loading ? (
          <div className="flex min-h-[320px] flex-col items-center justify-center gap-3">
            <LoaderCircle size={30} className="animate-spin text-blue-600" />

            <p className="text-sm text-slate-500">Cargando tasaciones...</p>
          </div>
        ) : error ? (
          /* ERROR */

          <div className="flex min-h-[320px] flex-col items-center justify-center p-6 text-center">
            <AlertCircle size={35} className="text-red-500" />

            <h3 className="mt-3 text-sm font-semibold text-slate-800">
              No se pudieron cargar las tasaciones
            </h3>

            <p className="mt-2 text-xs text-slate-500">{error}</p>

            <button
              type="button"
              onClick={refreshValuations}
              className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Reintentar
            </button>
          </div>
        ) : valuations.length === 0 ? (
          /* SIN RESULTADOS */

          <div className="flex min-h-[320px] flex-col items-center justify-center p-6 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <Inbox size={32} />
            </div>

            <h3 className="mt-4 text-base font-semibold text-slate-800">
              No se encontraron tasaciones
            </h3>

            <p className="mt-2 max-w-sm text-sm text-slate-500">
              {hasFilters
                ? "Probá modificando los filtros de búsqueda."
                : "Las solicitudes de tasación aparecerán en esta sección."}
            </p>

            <button
              type="button"
              onClick={hasFilters ? resetFilters : () => setShowCreate(true)}
              className="mt-5 flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white"
            >
              {hasFilters ? <RotateCcw size={15} /> : <Plus size={15} />}

              {hasFilters ? "Limpiar filtros" : "Registrar tasación"}
            </button>
          </div>
        ) : (
          /* TABLA */

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] text-left">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  {[
                    "Propietario",
                    "Inmueble",
                    "Operación",
                    "Estado",
                    "Valor estimado",
                    "Fecha / Visita",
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
                {valuations.map((valuation) => {
                  const whatsappUrl = getWhatsAppUrl(
                    valuation.phone,
                    `Hola ${valuation.name}, nos comunicamos desde la inmobiliaria por tu solicitud de tasación.`,
                  );

                  return (
                    <tr
                      key={valuation._id}
                      className={`transition-colors hover:bg-slate-50 ${
                        !valuation.isRead ? "bg-blue-50/40" : ""
                      }`}
                    >
                      {/* PROPIETARIO */}

                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                            {valuation.name
                              .trim()
                              .split(/\s+/)
                              .slice(0, 2)
                              .map((part) => part[0])
                              .join("")
                              .toUpperCase()}

                            {!valuation.isRead && (
                              <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-white bg-blue-600" />
                            )}
                          </div>

                          <div className="min-w-0 max-w-[190px]">
                            <button
                              type="button"
                              onClick={() => openValuation(valuation)}
                              className="block max-w-full truncate text-left text-xs font-semibold text-slate-800 hover:text-blue-600"
                            >
                              {valuation.name}
                            </button>

                            <p className="mt-1 truncate text-[11px] text-slate-500">
                              {valuation.email || "Sin correo"}
                            </p>

                            <p className="mt-0.5 text-[11px] text-slate-500">
                              {valuation.phone || "Sin teléfono"}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* INMUEBLE */}

                      <td className="px-4 py-4">
                        <p className="text-xs font-semibold text-slate-700">
                          {PROPERTY_TYPE_LABELS[valuation.propertyType]}
                        </p>

                        <p className="mt-1 max-w-[200px] truncate text-[11px] text-slate-500">
                          {valuation.address}
                        </p>

                        <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-500">
                          <MapPin size={12} />

                          {valuation.city}
                        </p>

                        {valuation.surfaceTotal > 0 && (
                          <p className="mt-1 text-[11px] text-slate-400">
                            {valuation.surfaceTotal} m²
                          </p>
                        )}
                      </td>

                      {/* OPERACIÓN */}

                      <td className="px-4 py-4">
                        <span
                          className={`rounded-md px-2.5 py-1.5 text-[11px] font-semibold ${
                            valuation.operation === "venta"
                              ? "bg-blue-50 text-blue-700"
                              : "bg-purple-50 text-purple-700"
                          }`}
                        >
                          {VALUATION_OPERATION_LABELS[valuation.operation]}
                        </span>
                      </td>

                      {/* ESTADO */}

                      <td className="px-4 py-4">
                        <span
                          className={`whitespace-nowrap rounded-md px-2.5 py-1.5 text-[11px] font-semibold ${
                            VALUATION_STATUS_STYLES[valuation.status]
                          }`}
                        >
                          {VALUATION_STATUS_LABELS[valuation.status]}
                        </span>

                        <p className="mt-2 text-[11px] text-slate-400">
                          {CONTACT_SOURCE_LABELS[valuation.source]}
                        </p>
                      </td>

                      {/* VALOR ESTIMADO */}

                      <td className="px-4 py-4">
                        <p
                          className={`whitespace-nowrap text-xs font-bold ${
                            valuation.estimatedValue !== null &&
                            valuation.estimatedValue > 0
                              ? "text-emerald-700"
                              : "font-normal text-slate-400"
                          }`}
                        >
                          {formatEstimatedValue(
                            valuation.estimatedValue,
                            valuation.estimatedCurrency,
                          )}
                        </p>

                        {valuation.completedAt && (
                          <p className="mt-1 text-[10px] text-slate-400">
                            Tasación completada
                          </p>
                        )}
                      </td>

                      {/* FECHA */}

                      <td className="px-4 py-4">
                        <p className="whitespace-nowrap text-[11px] text-slate-600">
                          {formatContactDate(valuation.createdAt)}
                        </p>

                        {valuation.visitDate && (
                          <p className="mt-2 flex items-center gap-1 whitespace-nowrap text-[10px] text-purple-600">
                            <CalendarDays size={13} />

                            {formatContactDate(valuation.visitDate)}
                          </p>
                        )}
                      </td>

                      {/* ACCIONES */}

                      <td className="px-4 py-4">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            title="Ver tasación"
                            aria-label="Ver tasación"
                            onClick={() => openValuation(valuation)}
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

                          {valuation.email && (
                            <a
                              href={`mailto:${encodeURIComponent(
                                valuation.email,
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
                            title="Eliminar tasación"
                            aria-label="Eliminar tasación"
                            disabled={deletingId !== null}
                            onClick={() => void handleDelete(valuation)}
                            className="rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:opacity-50"
                          >
                            {deletingId === valuation._id ? (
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
              de {pagination.total} tasaciones
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Página anterior"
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
                aria-label="Página siguiente"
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

      {showCreate && (
        <ValuationForm
          onClose={() => setShowCreate(false)}
          onSuccess={() => {
            setShowCreate(false);

            resetFilters();

            refreshValuations();
          }}
        />
      )}

      {/* PANEL DE DETALLE */}

      {selectedValuation && (
        <ValuationDetail
          key={selectedValuation._id}
          valuation={selectedValuation}
          onClose={() => setSelectedValuation(null)}
          onUpdated={(valuation) => {
            setSelectedValuation(valuation);

            refreshValuations();
          }}
          onDeleted={() => {
            setSelectedValuation(null);

            refreshValuations();
          }}
        />
      )}
    </div>
  );
}
