"use client";

import { useEffect, useRef } from "react";

import L from "leaflet";

import "leaflet/dist/leaflet.css";

type Props = {
  lat: number;

  lng: number;

  title: string;
};

const TILE_URL =
  process.env.NEXT_PUBLIC_MAP_TILE_URL ||
  "https://tile.openstreetmap.org/{z}/{x}/{y}.png";

/* ========================================= */
/* MAPA INDIVIDUAL                           */
/* ========================================= */

export default function PropertyLocationMap({ lat, lng, title }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) return;

    const element = document.createElement("div");

    element.style.width = "100%";

    element.style.height = "100%";

    container.appendChild(element);

    const map = L.map(element, {
      center: [lat, lng],

      zoom: 15,

      minZoom: 5,

      maxZoom: 19,

      scrollWheelZoom: false,

      zoomControl: true,
    });

    L.tileLayer(TILE_URL, {
      maxZoom: 19,

      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    /* ========================================= */
    /* MARCADOR                                  */
    /* ========================================= */

    const markerElement = document.createElement("div");

    markerElement.style.width = "34px";

    markerElement.style.height = "34px";

    markerElement.style.backgroundColor = "#2563eb";

    markerElement.style.border = "3px solid white";

    markerElement.style.borderRadius = "50% 50% 50% 0";

    markerElement.style.transform = "rotate(-45deg)";

    markerElement.style.boxShadow = "0 3px 12px rgba(0,0,0,.3)";

    const centerDot = document.createElement("div");

    centerDot.style.position = "absolute";

    centerDot.style.width = "10px";

    centerDot.style.height = "10px";

    centerDot.style.top = "9px";

    centerDot.style.left = "9px";

    centerDot.style.backgroundColor = "white";

    centerDot.style.borderRadius = "50%";

    markerElement.appendChild(centerDot);

    const icon = L.divIcon({
      html: markerElement,

      className: "public-property-marker",

      iconSize: [34, 34],

      iconAnchor: [17, 38],
    });

    const marker = L.marker([lat, lng], {
      icon,

      title,

      alt: title,
    }).addTo(map);

    const popup = document.createElement("div");

    popup.textContent = title;

    marker.bindPopup(popup);

    /* ========================================= */
    /* AJUSTAR TAMAÑO                            */
    /* ========================================= */

    const observer = new ResizeObserver(() => {
      map.invalidateSize({
        pan: false,
      });
    });

    observer.observe(container);

    const frame = requestAnimationFrame(() => {
      map.invalidateSize();
    });

    return () => {
      cancelAnimationFrame(frame);

      observer.disconnect();

      map.remove();

      element.remove();
    };
  }, [lat, lng, title]);

  return (
    <div
      ref={containerRef}
      className="h-full w-full"
      aria-label="Ubicación de la propiedad"
    />
  );
}
