import type {
  AgendaEvent,
  AgendaEventStatus,
  AgendaFilters,
  AgendaEventsResponse,
  AgendaEventResponse,
} from "@/types/agenda";

import type {
  CreateAgendaEventInput,
  UpdateAgendaEventInput,
} from "@/validations/agenda";

/* ========================================= */
/* CONFIGURACIÓN                             */
/* ========================================= */

const API_URL = "/api/agenda";

/* ========================================= */
/* OBTENER EVENTOS                           */
/* ========================================= */

export async function getAgendaEvents(
  filters: AgendaFilters,
  signal?: AbortSignal,
): Promise<AgendaEventsResponse> {
  const searchParams = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      searchParams.set(key, String(value));
    }
  });

  const response = await fetch(`${API_URL}?${searchParams.toString()}`, {
    method: "GET",

    cache: "no-store",

    signal,
  });

  const result: AgendaEventsResponse = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "No se pudieron obtener los compromisos");
  }

  return result;
}

/* ========================================= */
/* OBTENER EVENTO POR ID                     */
/* ========================================= */

export async function getAgendaEventById(
  id: string,
  signal?: AbortSignal,
): Promise<AgendaEvent> {
  const response = await fetch(`${API_URL}/${encodeURIComponent(id)}`, {
    method: "GET",

    cache: "no-store",

    signal,
  });

  const result: AgendaEventResponse = await response.json();

  if (!response.ok || !result.success || !result.data) {
    throw new Error(result.message || "No se pudo obtener el compromiso");
  }

  return result.data;
}

/* ========================================= */
/* CREAR EVENTO                              */
/* ========================================= */

export async function createAgendaEvent(
  data: CreateAgendaEventInput,
): Promise<AgendaEvent> {
  const response = await fetch(API_URL, {
    method: "POST",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify(data),
  });

  const result: AgendaEventResponse = await response.json();

  if (!response.ok || !result.success || !result.data) {
    throw new Error(result.message || "No se pudo registrar el compromiso");
  }

  return result.data;
}

/* ========================================= */
/* ACTUALIZAR EVENTO                         */
/* ========================================= */

export async function updateAgendaEvent(
  id: string,
  data: UpdateAgendaEventInput,
): Promise<AgendaEvent> {
  const response = await fetch(`${API_URL}/${encodeURIComponent(id)}`, {
    method: "PATCH",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify(data),
  });

  const result: AgendaEventResponse = await response.json();

  if (!response.ok || !result.success || !result.data) {
    throw new Error(result.message || "No se pudo actualizar el compromiso");
  }

  return result.data;
}

/* ========================================= */
/* CAMBIAR ESTADO                            */
/* ========================================= */

export async function updateAgendaEventStatus(
  id: string,
  status: AgendaEventStatus,
): Promise<AgendaEvent> {
  return updateAgendaEvent(id, {
    status,
  });
}

/* ========================================= */
/* ELIMINAR EVENTO                           */
/* ========================================= */

export async function deleteAgendaEvent(id: string): Promise<void> {
  const response = await fetch(`${API_URL}/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });

  const result: AgendaEventResponse = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "No se pudo eliminar el compromiso");
  }
}
