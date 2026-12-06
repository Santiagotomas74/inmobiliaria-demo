"use client";

import { useState } from "react";

import { MapPin, Map, Trash2, LocateFixed } from "lucide-react";

import type { SettingsSectionProps } from "@/types/settings";

import LocationPicker from "@/components/admin/map/LocationPicker";

import { DEFAULT_SETTINGS } from "@/config/defaultSettings";

import {
  inputClass,
  labelClass,
  sectionClass,
  sectionTitleClass,
  sectionDescriptionClass,
} from "./settingsUtils";

export default function LocationSettings({
  data,
  onChange,
  disabled,
}: SettingsSectionProps<"location">) {
  const [mapMode, setMapMode] = useState<"office" | "center">("office");

  return (
    <fieldset disabled={disabled} className="space-y-5">
      {/* UBICACIÓN GENERAL */}

      <section className={sectionClass}>
        <h2 className={sectionTitleClass}>Ubicación general</h2>

        <p className={sectionDescriptionClass}>
          Definí la localidad principal en la que opera la inmobiliaria.
        </p>

        <div className="grid gap-5 md:grid-cols-3">
          <label>
            <span className={labelClass}>Localidad</span>

            <input
              value={data.city}
              onChange={(event) =>
                onChange({
                  city: event.target.value,
                })
              }
              className={inputClass}
            />
          </label>

          <label>
            <span className={labelClass}>Provincia</span>

            <input
              value={data.province}
              onChange={(event) =>
                onChange({
                  province: event.target.value,
                })
              }
              className={inputClass}
            />
          </label>

          <label>
            <span className={labelClass}>País</span>

            <input
              value={data.country}
              onChange={(event) =>
                onChange({
                  country: event.target.value,
                })
              }
              className={inputClass}
            />
          </label>
        </div>
      </section>

      {/* MAPA */}

      <section className={sectionClass}>
        <h2 className={sectionTitleClass}>Configuración geográfica</h2>

        <p className={sectionDescriptionClass}>
          Seleccioná la ubicación de la oficina y el centro inicial del mapa
          público.
        </p>

        <div className="mb-5 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setMapMode("office")}
            className={`flex items-center justify-center gap-2 rounded-lg px-3 py-3 text-xs font-semibold ${
              mapMode === "office"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-slate-500"
            }`}
          >
            <MapPin size={17} />
            Oficina comercial
          </button>

          <button
            type="button"
            onClick={() => setMapMode("center")}
            className={`flex items-center justify-center gap-2 rounded-lg px-3 py-3 text-xs font-semibold ${
              mapMode === "center"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-slate-500"
            }`}
          >
            <Map size={17} />
            Centro del mapa
          </button>
        </div>

        <div className={disabled ? "pointer-events-none opacity-60" : ""}>
          <LocationPicker
            value={mapMode === "office" ? data.officeLocation : data.mapCenter}
            onChange={(coordinates) => {
              if (mapMode === "office") {
                onChange({
                  officeLocation: coordinates,
                });
              } else {
                onChange({
                  mapCenter: coordinates,
                });
              }
            }}
          />
        </div>

        {mapMode === "office" ? (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500">
              {data.officeLocation
                ? "Ubicación de la oficina seleccionada."
                : "Todavía no seleccionaste una ubicación."}
            </p>

            {data.officeLocation && (
              <button
                type="button"
                onClick={() =>
                  onChange({
                    officeLocation: null,
                  })
                }
                className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600"
              >
                <Trash2 size={15} />
                Quitar ubicación
              </button>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={() =>
              onChange({
                mapCenter: {
                  ...DEFAULT_SETTINGS.location.mapCenter,
                },
              })
            }
            className="mt-4 flex items-center gap-2 text-xs font-semibold text-blue-600"
          >
            <LocateFixed size={16} />
            Restablecer centro inicial
          </button>
        )}
      </section>

      {/* ZOOM */}

      <section className={sectionClass}>
        <h2 className={sectionTitleClass}>Nivel de zoom inicial</h2>

        <p className={sectionDescriptionClass}>
          Determiná qué tan cerca se mostrará inicialmente el mapa público.
        </p>

        <div className="flex items-center gap-5">
          <input
            type="range"
            min={5}
            max={19}
            step={1}
            value={data.mapZoom}
            onChange={(event) =>
              onChange({
                mapZoom: Number(event.target.value),
              })
            }
            className="w-full accent-blue-600"
          />

          <span className="flex h-11 w-14 shrink-0 items-center justify-center rounded-lg border border-blue-100 bg-blue-50 text-lg font-bold text-blue-700">
            {data.mapZoom}
          </span>
        </div>

        <div className="mt-2 flex justify-between text-[11px] text-slate-400">
          <span>Vista regional</span>

          <span>Vista de calles</span>
        </div>

        <p className="mt-4 text-xs text-slate-500">
          Recomendamos un nivel de zoom entre 12 y 14 para visualizar una
          localidad y sus alrededores.
        </p>
      </section>
    </fieldset>
  );
}
