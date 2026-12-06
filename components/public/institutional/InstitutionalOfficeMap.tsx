"use client";

import { useEffect, useRef } from "react";

import L from "leaflet";

import "leaflet/dist/leaflet.css";

type Props = {
  lat: number;
  lng: number;
  businessName: string;
  address: string;
  primaryColor: string;
};

export default function InstitutionalOfficeMap({
  lat,
  lng,
  businessName,
  address,
  primaryColor,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    /* ========================================= */
    /* CREAR CONTENEDOR DEL MAPA                 */
    /* ========================================= */

    const mapElement = document.createElement("div");

    mapElement.style.width = "100%";
    mapElement.style.height = "100%";

    container.appendChild(mapElement);

    /* ========================================= */
    /* INICIALIZAR MAPA                          */
    /* ========================================= */

    const map = L.map(mapElement, {
      center: [lat, lng],
      zoom: 16,
      minZoom: 5,
      maxZoom: 19,
      scrollWheelZoom: false,
      zoomControl: true,
      attributionControl: true,
    });

    L.tileLayer(
      process.env.NEXT_PUBLIC_MAP_TILE_URL ||
        "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        maxZoom: 19,

        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      },
    ).addTo(map);

    /* ========================================= */
    /* ICONO PERSONALIZADO                       */
    /* ========================================= */

    const color = /^#[0-9a-f]{6}$/i.test(primaryColor)
      ? primaryColor
      : "#111c2e";

    const markerElement = document.createElement("div");

    markerElement.style.width = "44px";
    markerElement.style.height = "44px";
    markerElement.style.backgroundColor = color;
    markerElement.style.border = "3px solid white";
    markerElement.style.borderRadius = "50% 50% 50% 0";

    markerElement.style.transform = "rotate(-45deg)";

    markerElement.style.boxShadow = "0 5px 15px rgba(0,0,0,0.25)";

    markerElement.style.display = "flex";
    markerElement.style.alignItems = "center";
    markerElement.style.justifyContent = "center";

    const markerContent = document.createElement("span");

    markerContent.textContent = "⌂";
    markerContent.style.color = "white";
    markerContent.style.fontSize = "29px";
    markerContent.style.fontWeight = "bold";
    markerContent.style.transform = "rotate(45deg)";

    markerElement.appendChild(markerContent);

    const markerIcon = L.divIcon({
      html: markerElement,
      className: "institutional-office-marker",
      iconSize: [44, 44],
      iconAnchor: [22, 44],
      popupAnchor: [0, -44],
    });

    /* ========================================= */
    /* POPUP                                     */
    /* ========================================= */

    const popup = document.createElement("div");

    popup.style.minWidth = "160px";
    popup.style.padding = "5px";

    const title = document.createElement("strong");

    title.textContent = businessName;
    title.style.fontSize = "14px";

    popup.appendChild(title);

    if (address) {
      const description = document.createElement("p");

      description.textContent = address;
      description.style.margin = "6px 0 0";
      description.style.color = "#64748b";

      popup.appendChild(description);
    }

    L.marker([lat, lng], {
      icon: markerIcon,
      title: businessName,
    })
      .addTo(map)
      .bindPopup(popup);

    /* ========================================= */
    /* AJUSTAR TAMAÑO                            */
    /* ========================================= */

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
    });

    resizeObserver.observe(container);

    const frame = window.requestAnimationFrame(() => map.invalidateSize());

    /* ========================================= */
    /* LIMPIEZA                                  */
    /* ========================================= */

    return () => {
      window.cancelAnimationFrame(frame);

      resizeObserver.disconnect();

      map.remove();

      mapElement.remove();
    };
  }, [lat, lng, businessName, address, primaryColor]);

  return (
    <div
      ref={containerRef}
      className="h-full w-full"
      aria-label={`Mapa de ubicación de ${businessName}`}
    />
  );
}
