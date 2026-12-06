import type {
  ContactRelatedProperty,
  PublicContactType,
} from "@/types/publicContact";

import ContactHero from "./ContactHero";

import ContactForm from "./ContactForm";

import ContactInformation from "./ContactInformation";

import InstitutionalOffice from "@/components/public/institutional/InstitutionalOffice";

type Props = {
  initialProperty?: ContactRelatedProperty | null;
  initialType?: PublicContactType;
  propertyUnavailable?: boolean;
};

export default function ContactView({
  initialProperty = null,
  initialType = "general",
  propertyUnavailable = false,
}: Props) {
  return (
    <div className="w-full">
      {/* PORTADA */}

      <ContactHero />

      {/* FORMULARIO */}

      <section className="bg-slate-50 py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          {propertyUnavailable && (
            <div
              role="status"
              className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
            >
              La propiedad seleccionada ya no está disponible. Podés realizar
              una consulta general o seleccionar otra propiedad.
            </div>
          )}

          <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_390px]">
            <ContactForm
              key={`${initialProperty?._id || "general"}-${initialType}`}
              initialProperty={initialProperty}
              initialType={initialType}
            />

            <ContactInformation />
          </div>
        </div>
      </section>

      {/* UBICACIÓN */}

      <InstitutionalOffice />
    </div>
  );
}
