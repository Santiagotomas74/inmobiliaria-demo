"use client";

import { useCallback, useEffect, useState } from "react";

import { toast } from "sonner";

import {
  getProperties,
  updateProperty,
  deleteProperty,
  duplicateProperty,
} from "@/services/propertyService";

import type {
  Property,
  PropertyFilters,
  Pagination,
  PropertyStatus,
} from "@/types/property";

import type { UpdatePropertyInput } from "@/validations/property";

const INITIAL_FILTERS: PropertyFilters = {
  search: "",
  page: 1,
  limit: 10,
  sort: "newest",
};

const INITIAL_PAGINATION: Pagination = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
};

export default function useProperties() {
  const [properties, setProperties] = useState<Property[]>([]);

  const [filters, setFilters] = useState<PropertyFilters>(INITIAL_FILTERS);

  const [pagination, setPagination] = useState<Pagination>(INITIAL_PAGINATION);

  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [busyId, setBusyId] = useState<string | null>(null);

  const [refreshKey, setRefreshKey] = useState(0);

  /* ========================================= */
  /* DEBOUNCE DEL BUSCADOR                     */
  /* ========================================= */

  useEffect(() => {
    const timeout = setTimeout(() => {
      setFilters((previous) => {
        if (previous.search === search.trim()) {
          return previous;
        }

        return {
          ...previous,
          search: search.trim(),
          page: 1,
        };
      });
    }, 400);

    return () => clearTimeout(timeout);
  }, [search]);

  /* ========================================= */
  /* OBTENER PROPIEDADES                       */
  /* ========================================= */

  useEffect(() => {
    const controller = new AbortController();

    async function loadProperties() {
      try {
        setLoading(true);
        setError("");

        const result = await getProperties(filters, controller.signal);

        if (controller.signal.aborted) return;

        const lastPage = Math.max(1, result.pagination.totalPages);

        if ((filters.page ?? 1) > lastPage) {
          setFilters((previous) => ({
            ...previous,
            page: lastPage,
          }));

          return;
        }

        setProperties(result.data);
        setPagination(result.pagination);
      } catch (error) {
        if (controller.signal.aborted) return;

        setError(
          error instanceof Error
            ? error.message
            : "Error al obtener las propiedades",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadProperties();

    return () => controller.abort();
  }, [filters, refreshKey]);

  /* ========================================= */
  /* MODIFICAR FILTROS                         */
  /* ========================================= */

  const changeFilters = useCallback((newFilters: Partial<PropertyFilters>) => {
    setFilters((previous) => ({
      ...previous,
      ...newFilters,
      page: 1,
    }));
  }, []);

  const resetFilters = useCallback(() => {
    setSearch("");
    setFilters({ ...INITIAL_FILTERS });
  }, []);

  const changePage = useCallback((page: number) => {
    setFilters((previous) => ({
      ...previous,
      page: Math.max(1, page),
    }));
  }, []);

  const refresh = useCallback(() => {
    setRefreshKey((previous) => previous + 1);
  }, []);

  /* ========================================= */
  /* ACTUALIZACIÓN RÁPIDA                      */
  /* ========================================= */

  async function handleUpdate(
    id: string,
    data: UpdatePropertyInput,
    successMessage: string,
  ): Promise<boolean> {
    try {
      setBusyId(id);

      const updated = await updateProperty(id, data);

      setProperties((previous) =>
        previous.map((property) => (property._id === id ? updated : property)),
      );

      toast.success(successMessage);

      refresh();

      return true;
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "No se pudo actualizar la propiedad",
      );

      return false;
    } finally {
      setBusyId(null);
    }
  }

  /* ========================================= */
  /* CAMBIAR ESTADO                            */
  /* ========================================= */

  async function changeStatus(id: string, status: PropertyStatus) {
    return handleUpdate(id, { status }, "Estado actualizado correctamente");
  }

  /* ========================================= */
  /* CAMBIAR VISIBILIDAD                       */
  /* ========================================= */

  async function toggleActive(property: Property) {
    return handleUpdate(
      property._id,
      { active: !property.active },
      property.active ? "Propiedad desactivada" : "Propiedad activada",
    );
  }

  /* ========================================= */
  /* DESTACAR PROPIEDAD                        */
  /* ========================================= */

  async function toggleFeatured(property: Property) {
    return handleUpdate(
      property._id,
      { featured: !property.featured },
      property.featured
        ? "Propiedad quitada de destacadas"
        : "Propiedad destacada correctamente",
    );
  }

  /* ========================================= */
  /* DUPLICAR                                  */
  /* ========================================= */

  async function handleDuplicate(id: string) {
    try {
      setBusyId(id);

      await duplicateProperty(id);

      toast.success("Propiedad duplicada como publicación desactivada");

      refresh();

      return true;
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "No se pudo duplicar la propiedad",
      );

      return false;
    } finally {
      setBusyId(null);
    }
  }

  /* ========================================= */
  /* ELIMINAR                                  */
  /* ========================================= */

  async function handleDelete(id: string) {
    try {
      setBusyId(id);

      await deleteProperty(id);

      setProperties((previous) =>
        previous.filter((property) => property._id !== id),
      );

      toast.success("Propiedad eliminada correctamente");

      refresh();

      return true;
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "No se pudo eliminar la propiedad",
      );

      return false;
    } finally {
      setBusyId(null);
    }
  }

  return {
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
  };
}
