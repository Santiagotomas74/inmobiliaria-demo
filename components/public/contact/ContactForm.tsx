"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

import {
  Send,
  LoaderCircle,
  AlertCircle,
  Search,
  MapPin,
  House,
  X,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";

import type {
  PublicContactData,
  PublicContactType,
  ContactRelatedProperty,
} from "@/types/publicContact";

import { publicContactSchema } from "@/validations/publicContact";

import {
  sendPublicContact,
  PublicContactError,
} from "@/services/publicContactService";

import { getPublicProperties } from "@/services/publicPropertyService";

import {
  INITIAL_CONTACT_DATA,
  CONTACT_TYPE_OPTIONS,
  inputClass,
  labelClass,
  textareaClass,
  errorClass,
} from "./contactUtils";

import ContactSuccess from "./ContactSuccess";

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

type Props = {
  initialProperty?: ContactRelatedProperty | null;
  initialType?: PublicContactType;
};

type FormErrors = Partial<Record<keyof PublicContactData, string>>;

/* ========================================= */
/* COMPONENTE                                */
/* ========================================= */

export default function ContactForm({
  initialProperty = null,
  initialType = "general",
}: Props) {
  /* ======================================= */
  /* ESTADOS                                 */
  /* ======================================= */

  const [data, setData] = useState<PublicContactData>(() => ({
    ...INITIAL_CONTACT_DATA,

    type: initialProperty
      ? initialType === "visita"
        ? "visita"
        : "propiedad"
      : initialType,

    propertyId: initialProperty?._id || null,
  }));

  const [selectedProperty, setSelectedProperty] =
    useState<ContactRelatedProperty | null>(initialProperty);

  const [search, setSearch] = useState("");

  const [properties, setProperties] = useState<ContactRelatedProperty[]>([]);

  const [searchingProperties, setSearchingProperties] = useState(false);

  const [searchError, setSearchError] = useState("");

  const [errors, setErrors] = useState<FormErrors>({});

  const [error, setError] = useState("");

  const [sending, setSending] = useState(false);

  const [submittedName, setSubmittedName] = useState<string | null>(null);

  const busyRef = useRef(false);

  const submitController = useRef<AbortController | null>(null);

  /* ======================================= */
  /* ESTADOS DERIVADOS                       */
  /* ======================================= */

  const requiresProperty = data.type === "propiedad" || data.type === "visita";

  /* ======================================= */
  /* LIMPIEZA                                */
  /* ======================================= */

  useEffect(() => {
    return () => {
      submitController.current?.abort();
    };
  }, []);

  /* ======================================= */
  /* BUSCAR PROPIEDADES                      */
  /* ======================================= */

  useEffect(() => {
    if (!requiresProperty || selectedProperty) {
      return;
    }

    const controller = new AbortController();

    const timeout = window.setTimeout(async () => {
      try {
        setSearchingProperties(true);

        setSearchError("");

        const result = await getPublicProperties(
          {
            search: search.trim(),
            limit: 6,
          },
          controller.signal,
        );

        if (controller.signal.aborted) {
          return;
        }

        setProperties(
          result.data.map((property) => ({
            _id: property._id,
            title: property.title,
            mainImage: property.mainImage || property.images?.[0]?.url || "",
            city: property.city,
            province: property.province,
          })),
        );
      } catch {
        if (controller.signal.aborted) {
          return;
        }

        setProperties([]);

        setSearchError("No se pudieron cargar las propiedades");
      } finally {
        if (!controller.signal.aborted) {
          setSearchingProperties(false);
        }
      }
    }, 350);

    return () => {
      window.clearTimeout(timeout);

      controller.abort();
    };
  }, [search, requiresProperty, selectedProperty]);

  /* ======================================= */
  /* MODIFICAR CAMPO                         */
  /* ======================================= */

  function handleChange<K extends keyof PublicContactData>(
    field: K,
    value: PublicContactData[K],
  ) {
    setData((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: undefined,
    }));

    setError("");
  }

  /* ======================================= */
  /* CAMBIAR TIPO DE CONSULTA                */
  /* ======================================= */

  function handleTypeChange(type: PublicContactType) {
    setData((previous) => ({
      ...previous,

      type,

      propertyId: type === "general" ? null : previous.propertyId,
    }));

    if (type === "general") {
      setSelectedProperty(null);

      setSearch("");

      setProperties([]);
    }

    setErrors((previous) => ({
      ...previous,
      type: undefined,
      propertyId: undefined,
    }));

    setError("");
  }

  /* ======================================= */
  /* SELECCIONAR PROPIEDAD                   */
  /* ======================================= */

  function handleSelectProperty(property: ContactRelatedProperty) {
    setSelectedProperty(property);

    handleChange("propertyId", property._id);

    setSearch("");
  }

  /* ======================================= */
  /* QUITAR PROPIEDAD                        */
  /* ======================================= */

  function handleRemoveProperty() {
    setSelectedProperty(null);

    handleChange("propertyId", null);

    setSearch("");
  }

  /* ======================================= */
  /* ENVIAR FORMULARIO                       */
  /* ======================================= */

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (busyRef.current) return;

    setError("");

    setErrors({});

    const validation = publicContactSchema.safeParse(data);

    if (!validation.success) {
      const fieldErrors: FormErrors = {};

      for (const issue of validation.error.issues) {
        const field = issue.path[0] as keyof PublicContactData;

        if (!fieldErrors[field]) {
          fieldErrors[field] = issue.message;
        }
      }

      setErrors(fieldErrors);

      setError("Revisá los campos del formulario antes de continuar.");

      return;
    }

    const controller = new AbortController();

    submitController.current = controller;

    try {
      busyRef.current = true;

      setSending(true);

      await sendPublicContact(validation.data, controller.signal);

      if (!controller.signal.aborted) {
        setSubmittedName(data.name);
      }
    } catch (error) {
      if (controller.signal.aborted) {
        return;
      }

      if (error instanceof PublicContactError) {
        if (error.errors) {
          const fieldErrors: FormErrors = {};

          for (const [field, messages] of Object.entries(error.errors)) {
            fieldErrors[field as keyof PublicContactData] = messages[0];
          }

          setErrors(fieldErrors);
        }

        setError(error.message);
      } else {
        setError(
          "No se pudo enviar la consulta. Verificá tu conexión e intentá nuevamente.",
        );
      }
    } finally {
      busyRef.current = false;

      if (!controller.signal.aborted) {
        setSending(false);
      }

      submitController.current = null;
    }
  }

  /* ======================================= */
  /* NUEVA CONSULTA                          */
  /* ======================================= */

  function handleReset() {
    setData({
      ...INITIAL_CONTACT_DATA,
    });

    setSelectedProperty(null);

    setSearch("");

    setProperties([]);

    setErrors({});

    setError("");

    setSubmittedName(null);
  }

  /* ======================================= */
  /* CONFIRMACIÓN                            */
  /* ======================================= */

  if (submittedName !== null) {
    return <ContactSuccess name={submittedName} onReset={handleReset} />;
  }

  /* ======================================= */
  /* FORMULARIO                              */
  /* ======================================= */

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
      <h2 className="text-2xl font-bold text-brand-primary sm:text-3xl">
        Envianos tu consulta
      </h2>

      <p className="mt-3 text-sm leading-relaxed text-slate-500">
        Completá el siguiente formulario y nos pondremos en contacto con vos.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-6">
        {/* NOMBRE */}

        <div>
          <label htmlFor="contact-name" className={labelClass}>
            Nombre y apellido *
          </label>

          <input
            id="contact-name"
            type="text"
            autoComplete="name"
            value={data.name}
            maxLength={120}
            disabled={sending}
            placeholder="Tu nombre completo"
            aria-invalid={Boolean(errors.name)}
            onChange={(event) => handleChange("name", event.target.value)}
            className={inputClass}
          />

          {errors.name && <p className={errorClass}>{errors.name}</p>}
        </div>

        {/* EMAIL Y TELÉFONO */}

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-email" className={labelClass}>
              Correo electrónico
            </label>

            <input
              id="contact-email"
              type="email"
              autoComplete="email"
              value={data.email}
              maxLength={254}
              disabled={sending}
              placeholder="nombre@email.com"
              aria-invalid={Boolean(errors.email)}
              onChange={(event) => handleChange("email", event.target.value)}
              className={inputClass}
            />

            {errors.email && <p className={errorClass}>{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="contact-phone" className={labelClass}>
              Teléfono
            </label>

            <input
              id="contact-phone"
              type="tel"
              autoComplete="tel"
              value={data.phone}
              maxLength={30}
              disabled={sending}
              placeholder="+54 9 11..."
              aria-invalid={Boolean(errors.phone)}
              onChange={(event) => handleChange("phone", event.target.value)}
              className={inputClass}
            />

            {errors.phone && <p className={errorClass}>{errors.phone}</p>}
          </div>
        </div>

        <p className="-mt-3 text-xs text-slate-400">
          Ingresá al menos un correo electrónico o número de teléfono.
        </p>

        {/* TIPO DE CONSULTA */}

        <div>
          <label htmlFor="contact-type" className={labelClass}>
            Tipo de consulta *
          </label>

          <select
            id="contact-type"
            value={data.type}
            disabled={sending}
            onChange={(event) =>
              handleTypeChange(event.target.value as PublicContactType)
            }
            className={inputClass}
          >
            {CONTACT_TYPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          {errors.type && <p className={errorClass}>{errors.type}</p>}
        </div>

        {/* PROPIEDAD RELACIONADA */}

        {requiresProperty && (
          <div>
            <label
              htmlFor={selectedProperty ? undefined : "contact-property-search"}
              className={labelClass}
            >
              Propiedad relacionada *
            </label>

            {selectedProperty ? (
              <div className="flex items-center gap-4 rounded-xl border border-brand-primary/20 bg-brand-primary/5 p-3">
                <div className="flex h-20 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100">
                  {selectedProperty.mainImage ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={selectedProperty.mainImage}
                      alt={selectedProperty.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <House size={28} className="text-slate-400" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                    <CheckCircle2 size={14} />
                    Propiedad seleccionada
                  </div>

                  <p className="truncate text-sm font-semibold text-brand-primary">
                    {selectedProperty.title}
                  </p>

                  <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                    <MapPin size={13} />

                    {selectedProperty.city}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={sending}
                  onClick={handleRemoveProperty}
                  aria-label="Quitar propiedad seleccionada"
                  className="rounded-lg p-2 text-slate-400 hover:bg-white hover:text-red-500"
                >
                  <X size={18} />
                </button>
              </div>
            ) : (
              <div className="overflow-hidden rounded-xl border border-slate-200">
                {/* BUSCADOR */}

                <div className="relative">
                  <Search
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="contact-property-search"
                    value={search}
                    disabled={sending}
                    placeholder="Buscar por título o ubicación..."
                    onChange={(event) => setSearch(event.target.value)}
                    className="w-full border-b border-slate-200 py-3 pl-11 pr-4 text-sm outline-none"
                  />
                </div>

                {/* RESULTADOS */}

                <div className="max-h-64 overflow-y-auto">
                  {searchingProperties ? (
                    <div className="flex items-center justify-center gap-2 p-6 text-sm text-slate-500">
                      <LoaderCircle size={18} className="animate-spin" />
                      Buscando propiedades...
                    </div>
                  ) : searchError ? (
                    <p className="p-5 text-center text-sm text-red-500">
                      {searchError}
                    </p>
                  ) : properties.length === 0 ? (
                    <p className="p-5 text-center text-sm text-slate-500">
                      No se encontraron propiedades.
                    </p>
                  ) : (
                    properties.map((property) => (
                      <button
                        key={property._id}
                        type="button"
                        disabled={sending}
                        onClick={() => handleSelectProperty(property)}
                        className="flex w-full items-center gap-3 border-b border-slate-100 p-3 text-left last:border-b-0 hover:bg-slate-50"
                      >
                        <div className="flex h-14 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100">
                          {property.mainImage ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={property.mainImage}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <House size={20} className="text-slate-400" />
                          )}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-slate-800">
                            {property.title}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {property.city}, {property.province}
                          </p>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}

            {errors.propertyId && (
              <p className={errorClass}>{errors.propertyId}</p>
            )}
          </div>
        )}

        {/* MENSAJE */}

        <div>
          <label htmlFor="contact-message" className={labelClass}>
            Mensaje *
          </label>

          <textarea
            id="contact-message"
            value={data.message}
            disabled={sending}
            maxLength={5000}
            placeholder={
              data.type === "visita"
                ? "Contanos qué días y horarios tenés disponibles para realizar una visita..."
                : "Contanos cómo podemos ayudarte..."
            }
            aria-invalid={Boolean(errors.message)}
            onChange={(event) => handleChange("message", event.target.value)}
            className={textareaClass}
          />

          <div className="mt-1 flex justify-between gap-3">
            <div>
              {errors.message && <p className={errorClass}>{errors.message}</p>}
            </div>

            <span className="text-xs text-slate-400">
              {data.message.length}/5000
            </span>
          </div>
        </div>

        {/* HONEYPOT */}

        <div
          aria-hidden="true"
          className="absolute -left-[9999px] h-px w-px overflow-hidden"
        >
          <label htmlFor="contact-website">Website</label>

          <input
            id="contact-website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={data.website}
            onChange={(event) => handleChange("website", event.target.value)}
          />
        </div>

        {/* CONSENTIMIENTO */}

        <div>
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={data.acceptedPrivacy}
              disabled={sending}
              onChange={(event) =>
                handleChange("acceptedPrivacy", event.target.checked)
              }
              className="mt-0.5 h-4 w-4 shrink-0 accent-brand-primary"
            />

            <span className="text-sm leading-relaxed text-slate-600">
              Acepto que la inmobiliaria utilice los datos proporcionados para
              responder y gestionar mi consulta.
            </span>
          </label>

          {errors.acceptedPrivacy && (
            <p className={errorClass}>{errors.acceptedPrivacy}</p>
          )}
        </div>

        {/* ERROR GENERAL */}

        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle size={20} className="shrink-0" />

            {error}
          </div>
        )}

        {/* ENVIAR */}

        <button
          type="submit"
          disabled={sending}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-primary px-6 py-4 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {sending ? (
            <LoaderCircle size={19} className="animate-spin" />
          ) : (
            <Send size={19} />
          )}

          {sending ? "Enviando consulta..." : "Enviar consulta"}
        </button>

        <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
          <ShieldCheck size={16} />
          Tus datos serán utilizados para gestionar tu consulta.
        </div>
      </form>
    </div>
  );
}
