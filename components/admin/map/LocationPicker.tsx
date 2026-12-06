"use client";

import dynamic from "next/dynamic";

import { LoaderCircle, MapPin, LocateFixed, Info } from "lucide-react";

import { MAP_CONFIG } from "@/config/map";

import type { LocationPickerProps } from "./LocationPickerMap";

const LocationPickerMap = dynamic(() => import("./LocationPickerMap"), {
  ssr: false,

  loading: () => (
    <div className="flex h-full items-center justify-center gap-2 bg-slate-100 text-sm text-slate-500">
      <LoaderCircle size={20} className="animate-spin" />
      Cargando mapa...
    </div>
  ),
});

export default function LocationPicker({
  value,
  onChange,
}: LocationPickerProps) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <MapPin size={17} className="text-blue-600" />
            Ubicación de la propiedad
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            Hacé clic en el mapa o arrastrá el marcador.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onChange({
              lat: MAP_CONFIG.center.lat,
              lng: MAP_CONFIG.center.lng,
            })
          }
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
        >
          <LocateFixed size={15} />
          Seleccionar centro de San Miguel
        </button>
      </div>

      <div className="relative isolate h-[380px] overflow-hidden rounded-xl border border-slate-200">
        <LocationPickerMap value={value} onChange={onChange} />
      </div>

      {value ? (
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Latitud</p>

            <p className="mt-1 text-sm font-semibold text-slate-700">
              {value.lat.toFixed(6)}
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Longitud</p>

            <p className="mt-1 text-sm font-semibold text-slate-700">
              {value.lng.toFixed(6)}
            </p>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-700">
          <Info size={16} />
          Todavía no seleccionaste una ubicación.
        </div>
      )}
    </div>
  );
}
