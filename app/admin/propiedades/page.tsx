"use client";

import { useState } from "react";

import Link from "next/link";

import {
  Plus,
  RefreshCw,
  MapPinned,
  AlertCircle,
  Building2,
  Info,
} from "lucide-react";

import useProperties from "@/hooks/useProperties";

import PropertyFilters from "@/components/admin/properties/PropertyFilters";
import PropertiesTable from "@/components/admin/properties/PropertiesTable";
import DeletePropertyModal from "@/components/admin/properties/DeletePropertyModal";

import type { Property } from "@/types/property";

export default function AdminPropertiesPage() {
  const [propertyToDelete, setPropertyToDelete] = useState<Property | null>(
    null,
  );

  const {
    properties,
    filters,
    pagination,
    search,
    loading,
    error,
    busyId,

    setSearch,
    changeFilters,
    resetFilters,
    changePage,
    refresh,

    changeStatus,
    toggleActive,
    toggleFeatured,
    handleDuplicate,
    handleDelete,
  } = useProperties();

  /* ========================================= */
  /* ELIMINAR PROPIEDAD                        */
  /* ========================================= */

  async function confirmDelete() {
    if (!propertyToDelete || busyId) return;

    const success = await handleDelete(propertyToDelete._id);

    if (success) {
      setPropertyToDelete(null);
    }
  }

  /* ========================================= */
  /* DUPLICAR PROPIEDAD                        */
  /* ========================================= */

  async function confirmDuplicate(property: Property) {
    if (busyId) return;

    const confirmed = window.confirm(
      `¿Querés duplicar "${property.title}"?\n\n` +
        "Se creará una copia desactivada y sin fotografías.",
    );

    if (!confirmed) return;

    await handleDuplicate(property._id);
  }

  return (
    <div className="space-y-5">
      {/* ========================================= */}
      {/* ENCABEZADO                                */}
      {/* ========================================= */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-blue-600">
            <Building2 size={15} />
            Gestión inmobiliaria
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Propiedades
          </h1>

          <p className="mt-1.5 text-sm text-slate-500">
            Administrá y mantené actualizado tu catálogo de propiedades.
          </p>
        </div>

        {/* ACCIONES PRINCIPALES */}

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={loading || busyId !== null}
            onClick={refresh}
            className="
              flex h-10 items-center gap-2
              rounded-lg border border-slate-200
              bg-white px-3 text-xs font-medium
              text-slate-600 shadow-sm
              hover:bg-slate-50
              disabled:cursor-not-allowed disabled:opacity-50
            "
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Actualizar
          </button>

          <Link
            href="/admin/mapa"
            className="
              flex h-10 items-center gap-2
              rounded-lg border border-slate-200
              bg-white px-3 text-xs font-medium
              text-slate-600 shadow-sm hover:bg-slate-50
            "
          >
            <MapPinned size={16} />
            Ver mapa
          </Link>

          <Link
            href="/admin/propiedades/nueva"
            className="
              flex h-10 items-center gap-2
              rounded-lg bg-blue-600 px-4
              text-xs font-semibold text-white
              shadow-sm transition-colors hover:bg-blue-700
            "
          >
            <Plus size={18} />
            Nueva propiedad
          </Link>
        </div>
      </div>

      {/* ========================================= */}
      {/* FILTROS                                   */}
      {/* ========================================= */}

      <PropertyFilters
        filters={filters}
        search={search}
        onSearchChange={setSearch}
        onChange={(newFilters) => {
          // Evitar comparar precios de monedas diferentes.

          if (
            "currency" in newFilters &&
            newFilters.currency !== filters.currency
          ) {
            changeFilters({
              ...newFilters,
              minPrice: undefined,
              maxPrice: undefined,

              sort:
                filters.sort === "price_asc" || filters.sort === "price_desc"
                  ? "newest"
                  : filters.sort,
            });

            return;
          }

          changeFilters(newFilters);
        }}
        onReset={resetFilters}
      />

      {/* ========================================= */}
      {/* MANEJO DE ERRORES                         */}
      {/* ========================================= */}

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 p-4"
        >
          <div className="flex items-start gap-3">
            <AlertCircle size={21} className="mt-0.5 shrink-0 text-red-600" />

            <div>
              <p className="text-sm font-semibold text-red-800">
                No se pudieron cargar las propiedades
              </p>

              <p className="mt-1 text-xs text-red-600">{error}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            className="rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
          >
            Reintentar
          </button>
        </div>
      )}

      {/* ========================================= */}
      {/* TABLA                                     */}
      {/* ========================================= */}

      {!error && (
        <PropertiesTable
          properties={properties}
          pagination={pagination}
          loading={loading}
          busyId={busyId}
          onPageChange={changePage}
          onLimitChange={(limit) => changeFilters({ limit })}
          onStatusChange={(id, status) => {
            void changeStatus(id, status);
          }}
          onToggleActive={(property) => {
            void toggleActive(property);
          }}
          onToggleFeatured={(property) => {
            void toggleFeatured(property);
          }}
          onDuplicate={(property) => {
            void confirmDuplicate(property);
          }}
          onDelete={setPropertyToDelete}
        />
      )}

      {/* ========================================= */}
      {/* INFORMACIÓN                               */}
      {/* ========================================= */}

      <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-4">
        <Info size={17} className="mt-0.5 shrink-0 text-blue-600" />

        <div>
          <p className="text-xs font-semibold text-slate-700">
            Visibilidad de las propiedades
          </p>

          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            Las propiedades desactivadas permanecen guardadas en el sistema,
            pero no aparecen en el catálogo público. Las propiedades vendidas o
            alquiladas tampoco aparecen en el catálogo público por defecto.
          </p>
        </div>
      </div>

      {/* ========================================= */}
      {/* MODAL DE ELIMINACIÓN                      */}
      {/* ========================================= */}

      <DeletePropertyModal
        property={propertyToDelete}
        loading={propertyToDelete !== null && busyId === propertyToDelete._id}
        onClose={() => {
          if (!busyId) {
            setPropertyToDelete(null);
          }
        }}
        onConfirm={() => {
          void confirmDelete();
        }}
      />
    </div>
  );
}
