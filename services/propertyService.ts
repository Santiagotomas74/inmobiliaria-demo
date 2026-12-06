import type {
  Property,
  PropertyFilters,
  PropertiesResponse,
  PropertyResponse,
} from "@/types/property";

import type {
  CreatePropertyInput,
  UpdatePropertyInput,
} from "@/validations/property";

const API_URL = "/api/properties";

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
/* OBTENER PROPIEDADES                       */
/* ========================================= */

export async function getProperties(
  filters: PropertyFilters = {},
  signal?: AbortSignal,
): Promise<PropertiesResponse> {
  const params = new URLSearchParams();

  params.set("admin", "true");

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

  return handleResponse<PropertiesResponse>(response);
}

/* ========================================= */
/* OBTENER PROPIEDAD POR ID                  */
/* ========================================= */

export async function getPropertyById(
  id: string,
  signal?: AbortSignal,
): Promise<Property> {
  const response = await fetch(`${API_URL}/${id}?admin=true`, {
    method: "GET",
    cache: "no-store",
    signal,
  });

  const result = await handleResponse<PropertyResponse>(response);

  if (!result.data) {
    throw new Error("Propiedad no encontrada");
  }

  return result.data;
}

/* ========================================= */
/* CREAR PROPIEDAD                           */
/* ========================================= */

export async function createProperty(
  data: CreatePropertyInput,
): Promise<Property> {
  const response = await fetch(API_URL, {
    method: "POST",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify(data),
  });

  const result = await handleResponse<PropertyResponse>(response);

  if (!result.data) {
    throw new Error("No se pudo crear la propiedad");
  }

  return result.data;
}

/* ========================================= */
/* ACTUALIZAR PROPIEDAD                      */
/* ========================================= */

export async function updateProperty(
  id: string,
  data: UpdatePropertyInput,
): Promise<Property> {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PATCH",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify(data),
  });

  const result = await handleResponse<PropertyResponse>(response);

  if (!result.data) {
    throw new Error("No se pudo actualizar la propiedad");
  }

  return result.data;
}

/* ========================================= */
/* ELIMINAR PROPIEDAD                        */
/* ========================================= */

export async function deleteProperty(id: string): Promise<void> {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
  });

  await handleResponse(response);
}

/* ========================================= */
/* DUPLICAR PROPIEDAD                        */
/* ========================================= */

export async function duplicateProperty(id: string): Promise<Property> {
  const property = await getPropertyById(id);

  return createProperty({
    title: `${property.title.slice(0, 142)} (copia)`,
    description: property.description,

    type: property.type,
    operation: property.operation,

    price: property.price,
    currency: property.currency,
    expenses: property.expenses,
    priceOnRequest: property.priceOnRequest,

    address: property.address,
    city: property.city,
    province: property.province,
    neighborhood: property.neighborhood,
    postalCode: property.postalCode,

    location: property.location,
    publicLocation: property.publicLocation,
    showExactLocation: property.showExactLocation,

    rooms: property.rooms,
    bedrooms: property.bedrooms,
    bathrooms: property.bathrooms,
    garages: property.garages,

    surfaceTotal: property.surfaceTotal,
    surfaceCovered: property.surfaceCovered,
    surfaceUncovered: property.surfaceUncovered,

    age: property.age,
    floors: property.floors,
    condition: property.condition,

    amenities: property.amenities,
    services: property.services,

    images: [],
    mainImage: "",

    videoUrl: "",
    videoPublicId: "",

    virtualTourUrl: property.virtualTourUrl,

    status: "disponible",
    featured: false,
    active: false,
  });
}
