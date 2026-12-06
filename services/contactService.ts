import type {
  Contact,
  ContactFilters,
  ContactsResponse,
  ContactResponse,
} from "@/types/contact";

import type {
  CreateContactInput,
  UpdateContactInput,
} from "@/validations/contact";

const API_URL = "/api/contacts";

/* ========================================= */
/* MANEJO DE RESPUESTAS                      */
/* ========================================= */

async function handleResponse<T>(response: Response): Promise<T> {
  const result = await response.json().catch(() => null);

  if (!response.ok || !result?.success) {
    throw new Error(result?.message || "No se pudo completar la operación");
  }

  return result as T;
}

/* ========================================= */
/* OBTENER CONSULTAS                         */
/* ========================================= */

export async function getContacts(
  filters: ContactFilters = {},
  signal?: AbortSignal,
): Promise<ContactsResponse> {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  });

  const response = await fetch(`${API_URL}?${params.toString()}`, {
    method: "GET",
    cache: "no-store",
    signal,
  });

  return handleResponse<ContactsResponse>(response);
}

/* ========================================= */
/* OBTENER CONSULTA POR ID                   */
/* ========================================= */

export async function getContactById(
  id: string,
  signal?: AbortSignal,
): Promise<Contact> {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "GET",
    cache: "no-store",
    signal,
  });

  const result = await handleResponse<ContactResponse>(response);

  if (!result.data) {
    throw new Error("Consulta no encontrada");
  }

  return result.data;
}

/* ========================================= */
/* CREAR CONSULTA                            */
/* ========================================= */

export async function createContact(
  data: CreateContactInput,
): Promise<Contact> {
  const response = await fetch(API_URL, {
    method: "POST",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify(data),
  });

  const result = await handleResponse<ContactResponse>(response);

  if (!result.data) {
    throw new Error("No se pudo registrar la consulta");
  }

  return result.data;
}

/* ========================================= */
/* ACTUALIZAR CONSULTA                       */
/* ========================================= */

export async function updateContact(
  id: string,
  data: UpdateContactInput,
): Promise<Contact> {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PATCH",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify(data),
  });

  const result = await handleResponse<ContactResponse>(response);

  if (!result.data) {
    throw new Error("No se pudo actualizar la consulta");
  }

  return result.data;
}

/* ========================================= */
/* MARCAR COMO LEÍDA                         */
/* ========================================= */

export async function markContactAsRead(id: string): Promise<Contact> {
  return updateContact(id, {
    isRead: true,
  });
}

/* ========================================= */
/* ELIMINAR CONSULTA                         */
/* ========================================= */

export async function deleteContact(id: string): Promise<void> {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
  });

  await handleResponse(response);
}
