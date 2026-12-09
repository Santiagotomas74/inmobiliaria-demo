import "server-only";

import Property from "@/models/Property";
import Contact from "@/models/Contact";

type AgendaRelationsInput = {
  propertyId: string | null;

  contactId: string | null;

  clientName: string;

  clientPhone: string;

  clientEmail: string;

  location: string;
};

/* ========================================= */
/* ERROR DE RELACIÓN                         */
/* ========================================= */

export class AgendaRelationError extends Error {
  constructor(message: string) {
    super(message);

    this.name = "AgendaRelationError";
  }
}

/* ========================================= */
/* RESOLVER RELACIONES                       */
/* ========================================= */

export async function resolveAgendaRelations(input: AgendaRelationsInput) {
  let propertyId = input.propertyId;

  let propertyTitle = "";

  let clientName = input.clientName;

  let clientPhone = input.clientPhone;

  let clientEmail = input.clientEmail;

  let location = input.location;

  /* ======================================= */
  /* CONSULTA RELACIONADA                    */
  /* ======================================= */

  if (input.contactId) {
    const contact = await Contact.findById(input.contactId).lean();

    if (!contact) {
      throw new AgendaRelationError("La consulta relacionada no existe");
    }

    clientName = clientName || contact.name;

    clientPhone = clientPhone || contact.phone;

    clientEmail = clientEmail || contact.email;

    propertyId = propertyId || contact.propertyId;
  }

  /* ======================================= */
  /* PROPIEDAD RELACIONADA                   */
  /* ======================================= */

  if (propertyId) {
    const property = await Property.findById(propertyId)
      .select("title address neighborhood city province")
      .lean();

    if (!property) {
      throw new AgendaRelationError("La propiedad relacionada no existe");
    }

    propertyTitle = property.title;

    location =
      location ||
      [
        property.address,
        property.neighborhood,
        property.city,
        property.province,
      ]
        .filter(Boolean)
        .join(", ");
  }

  /* ======================================= */
  /* RESPUESTA                               */
  /* ======================================= */

  return {
    propertyId,

    propertyTitle,

    contactId: input.contactId,

    clientName,

    clientPhone,

    clientEmail,

    location,
  };
}
