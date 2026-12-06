"use client";

import { useState, type FormEvent } from "react";

import { useRouter } from "next/navigation";

import {
  Search,
  House,
  MapPin,
  SlidersHorizontal,
  ChevronDown,
} from "lucide-react";

import {
  PROPERTY_TYPES,
  type PropertyType,
  type PropertyOperation,
  type PropertyCurrency,
} from "@/types/property";

import { PROPERTY_TYPE_LABELS } from "../properties/propertyUtils";

/* ========================================= */
/* OPERACIONES                               */
/* ========================================= */

const operations: {
  value: PropertyOperation;
  label: string;
}[] = [
  {
    value: "venta",
    label: "Comprar",
  },
  {
    value: "alquiler",
    label: "Alquilar",
  },
  {
    value: "alquiler_temporario",
    label: "Temporario",
  },
];

const inputClass =
  "h-12 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition-colors focus:border-brand-secondary focus:ring-2 focus:ring-brand-secondary/10";

/* ========================================= */
/* COMPONENTE                                */
/* ========================================= */

export default function PropertySearch() {
  const router = useRouter();

  const [operation, setOperation] = useState<PropertyOperation>("venta");

  const [type, setType] = useState<PropertyType | "">("");

  const [search, setSearch] = useState("");

  const [currency, setCurrency] = useState<PropertyCurrency>("USD");

  const [minPrice, setMinPrice] = useState("");

  const [maxPrice, setMaxPrice] = useState("");

  const [advanced, setAdvanced] = useState(false);

  const [error, setError] = useState("");

  /* ========================================= */
  /* CAMBIAR OPERACIÓN                         */
  /* ========================================= */

  function changeOperation(value: PropertyOperation) {
    setOperation(value);

    setCurrency(value === "venta" ? "USD" : "ARS");

    setMinPrice("");
    setMaxPrice("");
    setError("");
  }

  /* ========================================= */
  /* REALIZAR BÚSQUEDA                         */
  /* ========================================= */

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");

    if (
      advanced &&
      minPrice !== "" &&
      maxPrice !== "" &&
      Number(minPrice) > Number(maxPrice)
    ) {
      setError("El precio mínimo no puede superar al máximo.");

      return;
    }

    const params = new URLSearchParams();

    params.set("operation", operation);

    if (type) {
      params.set("type", type);
    }

    if (search.trim()) {
      params.set("search", search.trim());
    }

    if (advanced && (minPrice || maxPrice)) {
      params.set("currency", currency);

      if (minPrice) {
        params.set("minPrice", minPrice);
      }

      if (maxPrice) {
        params.set("maxPrice", maxPrice);
      }
    }

    router.push(`/propiedades?${params.toString()}`);
  }

  /* ========================================= */
  /* RENDER                                    */
  /* ========================================= */

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full rounded-2xl bg-white p-4 text-slate-900 shadow-2xl sm:p-6"
    >
      {/* OPERACIÓN */}

      <div className="mb-5 flex gap-5 overflow-x-auto border-b border-slate-100 sm:gap-8">
        {operations.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => changeOperation(item.value)}
            aria-pressed={operation === item.value}
            className={`relative whitespace-nowrap pb-3 text-sm font-semibold transition-colors ${
              operation === item.value
                ? "text-brand-primary"
                : "text-slate-400 hover:text-slate-700"
            }`}
          >
            {item.label}

            {operation === item.value && (
              <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-brand-secondary" />
            )}
          </button>
        ))}
      </div>

      {/* CAMPOS PRINCIPALES */}

      <div className="grid gap-4 lg:grid-cols-[1fr_1.3fr_auto] lg:items-end">
        {/* TIPO */}

        <label>
          <span className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-600">
            <House size={15} />
            Tipo de propiedad
          </span>

          <select
            value={type}
            onChange={(event) =>
              setType(event.target.value as PropertyType | "")
            }
            className={inputClass}
          >
            <option value="">Todos los tipos</option>

            {PROPERTY_TYPES.map((item) => (
              <option key={item} value={item}>
                {PROPERTY_TYPE_LABELS[item]}
              </option>
            ))}
          </select>
        </label>

        {/* UBICACIÓN */}

        <label>
          <span className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-600">
            <MapPin size={15} />
            Ubicación
          </span>

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            maxLength={150}
            placeholder="Ciudad, barrio o dirección"
            className={inputClass}
          />
        </label>

        {/* BUSCAR */}

        <button
          type="submit"
          className="flex h-12 items-center justify-center gap-3 rounded-lg bg-brand-primary px-6 text-sm font-semibold text-white transition-opacity hover:opacity-90"
        >
          <Search size={19} />
          Buscar propiedades
        </button>
      </div>

      {/* FILTROS AVANZADOS */}

      <button
        type="button"
        onClick={() => setAdvanced(!advanced)}
        aria-expanded={advanced}
        className="mt-5 flex items-center gap-2 text-xs font-semibold text-brand-secondary hover:underline"
      >
        <SlidersHorizontal size={15} />

        {advanced ? "Ocultar filtros" : "Más filtros"}

        <ChevronDown
          size={15}
          className={`transition-transform ${advanced ? "rotate-180" : ""}`}
        />
      </button>

      {advanced && (
        <div className="mt-4 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-3">
          <label>
            <span className="mb-2 block text-xs font-semibold text-slate-600">
              Moneda
            </span>

            <select
              value={currency}
              onChange={(event) =>
                setCurrency(event.target.value as PropertyCurrency)
              }
              className={inputClass}
            >
              <option value="USD">Dólares (USD)</option>

              <option value="ARS">Pesos (ARS)</option>
            </select>
          </label>

          <label>
            <span className="mb-2 block text-xs font-semibold text-slate-600">
              Precio mínimo
            </span>

            <input
              type="number"
              min={0}
              step="any"
              value={minPrice}
              onChange={(event) => setMinPrice(event.target.value)}
              placeholder="Desde"
              className={inputClass}
            />
          </label>

          <label>
            <span className="mb-2 block text-xs font-semibold text-slate-600">
              Precio máximo
            </span>

            <input
              type="number"
              min={0}
              step="any"
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value)}
              placeholder="Hasta"
              className={inputClass}
            />
          </label>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-3 text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </form>
  );
}
