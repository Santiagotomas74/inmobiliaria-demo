"use client";

import {
  UserRound,
  Mail,
  Phone,
  ShieldCheck,
  MapPin,
  House,
  Ruler,
} from "lucide-react";

import {
  PROPERTY_TYPE_OPTIONS,
  inputClass,
  labelClass,
  textareaClass,
  errorClass,
  type ValuationStepProps,
} from "../valuationUtils";

export default function ContactStep({
  data,
  errors,
  disabled = false,
  onChange,
}: ValuationStepProps) {
  const propertyTypeLabel =
    PROPERTY_TYPE_OPTIONS.find((option) => option.value === data.propertyType)
      ?.label || data.propertyType;

  return (
    <div className="space-y-7">
      {/* ENCABEZADO */}

      <div>
        <h3 className="text-xl font-bold text-brand-primary sm:text-2xl">
          Datos de contacto
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          Dejanos tus datos para que nuestro equipo pueda comunicarse con vos y
          gestionar la tasación.
        </p>
      </div>

      {/* RESUMEN DEL INMUEBLE */}

      <div className="rounded-xl border border-brand-primary/10 bg-brand-primary/5 p-5">
        <h4 className="mb-4 text-sm font-bold text-brand-primary">
          Resumen de tu solicitud
        </h4>

        <div className="space-y-3 text-sm text-slate-600">
          <div className="flex items-center gap-2">
            <House size={17} className="shrink-0 text-brand-primary" />

            <span>
              {propertyTypeLabel} para{" "}
              {data.operation === "venta" ? "venta" : "alquiler"}
            </span>
          </div>

          <div className="flex items-start gap-2">
            <MapPin size={17} className="mt-0.5 shrink-0 text-brand-primary" />

            <span>
              {[data.address, data.city, data.province]
                .filter(Boolean)
                .join(", ")}
            </span>
          </div>

          {data.surfaceTotal > 0 && (
            <div className="flex items-center gap-2">
              <Ruler size={17} className="shrink-0 text-brand-primary" />

              <span>
                {data.surfaceTotal.toLocaleString("es-AR")} m² de superficie
                total
              </span>
            </div>
          )}
        </div>
      </div>

      {/* NOMBRE */}

      <div>
        <label htmlFor="valuation-name" className={labelClass}>
          Nombre y apellido *
        </label>

        <div className="relative">
          <UserRound
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            id="valuation-name"
            type="text"
            autoComplete="name"
            value={data.name}
            maxLength={120}
            disabled={disabled}
            placeholder="Tu nombre completo"
            aria-invalid={Boolean(errors.name)}
            onChange={(event) => onChange("name", event.target.value)}
            className={`${inputClass} pl-11`}
          />
        </div>

        {errors.name && <p className={errorClass}>{errors.name}</p>}
      </div>

      {/* EMAIL Y TELÉFONO */}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="valuation-email" className={labelClass}>
            Correo electrónico
          </label>

          <div className="relative">
            <Mail
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              id="valuation-email"
              type="email"
              autoComplete="email"
              value={data.email}
              maxLength={254}
              disabled={disabled}
              placeholder="nombre@email.com"
              aria-invalid={Boolean(errors.email)}
              onChange={(event) => onChange("email", event.target.value)}
              className={`${inputClass} pl-11`}
            />
          </div>

          {errors.email && <p className={errorClass}>{errors.email}</p>}
        </div>

        <div>
          <label htmlFor="valuation-phone" className={labelClass}>
            Teléfono
          </label>

          <div className="relative">
            <Phone
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              id="valuation-phone"
              type="tel"
              autoComplete="tel"
              value={data.phone}
              maxLength={30}
              disabled={disabled}
              placeholder="+54 9 11..."
              aria-invalid={Boolean(errors.phone)}
              onChange={(event) => onChange("phone", event.target.value)}
              className={`${inputClass} pl-11`}
            />
          </div>

          {errors.phone && <p className={errorClass}>{errors.phone}</p>}
        </div>
      </div>

      <p className="-mt-4 text-xs text-slate-400">
        Ingresá al menos un correo electrónico o número de teléfono.
      </p>

      {/* INFORMACIÓN ADICIONAL */}

      <div>
        <label htmlFor="valuation-description" className={labelClass}>
          Información adicional (opcional)
        </label>

        <textarea
          id="valuation-description"
          value={data.description}
          disabled={disabled}
          maxLength={5000}
          placeholder="Contanos más sobre tu propiedad: reformas realizadas, características especiales, disponibilidad para una visita..."
          onChange={(event) => onChange("description", event.target.value)}
          className={textareaClass}
        />

        <div className="mt-1 flex justify-between gap-3">
          <div>
            {errors.description && (
              <p className={errorClass}>{errors.description}</p>
            )}
          </div>

          <span className="text-xs text-slate-400">
            {data.description.length}/5000
          </span>
        </div>
      </div>

      {/* HONEYPOT */}

      <div
        aria-hidden="true"
        className="absolute -left-[9999px] h-px w-px overflow-hidden"
      >
        <label htmlFor="valuation-website">Website</label>

        <input
          id="valuation-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={data.website}
          onChange={(event) => onChange("website", event.target.value)}
        />
      </div>

      {/* CONSENTIMIENTO */}

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={data.acceptedPrivacy}
            disabled={disabled}
            onChange={(event) =>
              onChange("acceptedPrivacy", event.target.checked)
            }
            className="mt-1 h-4 w-4 shrink-0 accent-brand-primary"
          />

          <span className="text-sm leading-relaxed text-slate-600">
            Acepto que la inmobiliaria utilice los datos proporcionados para
            gestionar mi solicitud de tasación y comunicarse conmigo.
          </span>
        </label>

        {errors.acceptedPrivacy && (
          <p className={errorClass}>{errors.acceptedPrivacy}</p>
        )}

        <div className="mt-3 flex items-center gap-2 border-t border-slate-200 pt-3 text-xs text-slate-500">
          <ShieldCheck size={16} className="shrink-0" />
          Tus datos serán utilizados para gestionar esta solicitud.
        </div>
      </div>
    </div>
  );
}
