"use client";

import { useEffect, useMemo } from "react";

import {
  MapContainer,
  TileLayer,
  Marker,
  useMap,
  useMapEvents,
} from "react-leaflet";

import L from "leaflet";

import "leaflet/dist/leaflet.css";

import { MAP_CONFIG } from "@/config/map";

export type Coordinates = {
  lat: number;
  lng: number;
};

export type LocationPickerProps = {
  value: Coordinates | null;
  onChange: (value: Coordinates) => void;
};

const markerIcon = L.divIcon({
  className: "property-location-marker",

  html: `
    <div style="
      width:36px;
      height:36px;
      background:#2563eb;
      border:3px solid white;
      border-radius:50% 50% 50% 0;
      transform:rotate(-45deg);
      box-shadow:0 3px 10px rgba(0,0,0,.3);
      display:flex;
      align-items:center;
      justify-content:center;
    ">
      <div style="
        width:10px;
        height:10px;
        background:white;
        border-radius:50%;
      "></div>
    </div>
  `,

  iconSize: [36, 36],
  iconAnchor: [18, 36],
});

/* ========================================= */
/* EVENTOS DEL MAPA                          */
/* ========================================= */

function MapEvents({
  onChange,
}: {
  onChange: LocationPickerProps["onChange"];
}) {
  useMapEvents({
    click(event) {
      onChange({
        lat: event.latlng.lat,
        lng: event.latlng.lng,
      });
    },
  });

  return null;
}

/* ========================================= */
/* AJUSTAR CENTRO                            */
/* ========================================= */

function MapCenter({ value }: { value: Coordinates | null }) {
  const map = useMap();

  useEffect(() => {
    if (value) {
      map.panTo([value.lat, value.lng]);
    }
  }, [map, value]);

  useEffect(() => {
    const observer = new ResizeObserver(() => {
      map.invalidateSize();
    });

    observer.observe(map.getContainer());

    return () => observer.disconnect();
  }, [map]);

  return null;
}

/* ========================================= */
/* COMPONENTE PRINCIPAL                      */
/* ========================================= */

export default function LocationPickerMap({
  value,
  onChange,
}: LocationPickerProps) {
  const markerEvents = useMemo(
    () => ({
      dragend(event: L.LeafletEvent) {
        const marker = event.target as L.Marker;

        const position = marker.getLatLng();

        onChange({
          lat: position.lat,
          lng: position.lng,
        });
      },
    }),
    [onChange],
  );

  return (
    <MapContainer
      center={
        value
          ? [value.lat, value.lng]
          : [MAP_CONFIG.center.lat, MAP_CONFIG.center.lng]
      }
      zoom={value ? MAP_CONFIG.propertyZoom : MAP_CONFIG.zoom}
      minZoom={MAP_CONFIG.minZoom}
      maxZoom={MAP_CONFIG.maxZoom}
      scrollWheelZoom={false}
      className="h-full w-full"
    >
      <TileLayer
        url={MAP_CONFIG.tileUrl}
        attribution={MAP_CONFIG.attribution}
        maxZoom={MAP_CONFIG.maxZoom}
      />

      <MapEvents onChange={onChange} />

      <MapCenter value={value} />

      {value && (
        <Marker
          position={[value.lat, value.lng]}
          icon={markerIcon}
          draggable
          eventHandlers={markerEvents}
        />
      )}
    </MapContainer>
  );
}
