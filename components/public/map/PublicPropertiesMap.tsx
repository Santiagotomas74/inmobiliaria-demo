"use client";

import { useEffect, useRef } from "react";

import L from "leaflet";

import "leaflet/dist/leaflet.css";

import type { PublicMapProperty } from "@/types/publicMap";

import {
  formatPropertyPrice,
  PROPERTY_OPERATION_LABELS,
} from "../properties/propertyUtils";

type Coordinates = {
  lat: number;
  lng: number;
};

type Props = {
  properties: PublicMapProperty[];

  selectedId: string | null;

  onSelect: (id: string | null) => void;

  center: Coordinates;

  zoom: number;

  fitRequest: number;

  visible: boolean;
};

const TILE_URL =
  process.env.NEXT_PUBLIC_MAP_TILE_URL ||
  "https://tile.openstreetmap.org/{z}/{x}/{y}.png";

const OPERATION_COLORS = {
  venta: "#2563eb",

  alquiler: "#059669",

  alquiler_temporario: "#d97706",
};

/* ========================================= */
/* CREAR MARCADOR                            */
/* ========================================= */

function createPriceIcon(property: PublicMapProperty, selected: boolean) {
  const price = formatPropertyPrice(
    property.price,
    property.currency,
    property.priceOnRequest,
  );

  const color = selected
    ? "#111c2e"
    : OPERATION_COLORS[property.operation] || "#64748b";

  const container = document.createElement("div");

  container.style.position = "relative";
  container.style.display = "inline-flex";
  container.style.alignItems = "center";
  container.style.justifyContent = "center";
  container.style.whiteSpace = "nowrap";
  container.style.backgroundColor = color;
  container.style.color = "#ffffff";
  container.style.padding = "8px 13px";
  container.style.borderRadius = "999px";
  container.style.border = "2px solid white";
  container.style.fontSize = "12px";
  container.style.fontWeight = "700";
  container.style.lineHeight = "16px";
  container.style.boxShadow = "0 3px 12px rgba(0,0,0,0.25)";
  container.style.transform = selected ? "scale(1.12)" : "scale(1)";

  container.textContent = price;

  const arrow = document.createElement("span");

  arrow.style.position = "absolute";
  arrow.style.bottom = "-6px";
  arrow.style.left = "50%";
  arrow.style.width = "10px";
  arrow.style.height = "10px";
  arrow.style.backgroundColor = color;
  arrow.style.borderRight = "2px solid white";
  arrow.style.borderBottom = "2px solid white";
  arrow.style.transform = "translateX(-50%) rotate(45deg)";

  container.appendChild(arrow);

  const width = Math.max(90, Math.min(220, price.length * 8 + 30));

  return L.divIcon({
    className: "public-property-marker",

    html: container,

    iconSize: [width, 36],

    iconAnchor: [width / 2, 42],

    popupAnchor: [0, -43],
  });
}

/* ========================================= */
/* CREAR POPUP                               */
/* ========================================= */

function createPropertyPopup(property: PublicMapProperty) {
  const container = document.createElement("div");

  container.style.width = "235px";
  container.style.overflow = "hidden";
  container.style.fontFamily = "inherit";

  /* IMAGEN */

  if (property.mainImage) {
    const image = document.createElement("img");

    image.src = property.mainImage;
    image.alt = property.title;
    image.loading = "lazy";

    image.style.width = "100%";
    image.style.height = "135px";
    image.style.objectFit = "cover";
    image.style.borderRadius = "8px";

    container.appendChild(image);
  }

  /* OPERACIÓN */

  const operation = document.createElement("div");

  operation.textContent = PROPERTY_OPERATION_LABELS[property.operation];

  operation.style.marginTop = "10px";
  operation.style.fontSize = "11px";
  operation.style.fontWeight = "700";
  operation.style.textTransform = "uppercase";
  operation.style.color = OPERATION_COLORS[property.operation];

  container.appendChild(operation);

  /* PRECIO */

  const price = document.createElement("div");

  price.textContent = formatPropertyPrice(
    property.price,
    property.currency,
    property.priceOnRequest,
  );

  price.style.fontSize = "21px";
  price.style.fontWeight = "800";
  price.style.color = "#111c2e";
  price.style.marginTop = "5px";

  container.appendChild(price);

  /* TÍTULO */

  const title = document.createElement("div");

  title.textContent = property.title;

  title.style.fontSize = "14px";
  title.style.fontWeight = "600";
  title.style.marginTop = "7px";
  title.style.color = "#334155";

  container.appendChild(title);

  /* UBICACIÓN */

  const location = document.createElement("div");

  location.textContent = [property.neighborhood, property.city]
    .filter(Boolean)
    .filter((value, index, array) => array.indexOf(value) === index)
    .join(", ");

  location.style.fontSize = "12px";
  location.style.color = "#64748b";
  location.style.marginTop = "5px";

  container.appendChild(location);

  /* CARACTERÍSTICAS */

  const features = document.createElement("div");

  features.textContent = [
    property.bedrooms > 0 ? `${property.bedrooms} dorm.` : "",

    property.bathrooms > 0 ? `${property.bathrooms} baños` : "",

    property.surfaceTotal > 0 ? `${property.surfaceTotal} m²` : "",
  ]
    .filter(Boolean)
    .join(" · ");

  features.style.fontSize = "12px";
  features.style.color = "#64748b";
  features.style.marginTop = "10px";

  container.appendChild(features);

  /* ESTADO */

  if (property.status === "reservada") {
    const status = document.createElement("div");

    status.textContent = "Propiedad reservada";

    status.style.color = "#b45309";
    status.style.fontSize = "11px";
    status.style.fontWeight = "600";
    status.style.marginTop = "8px";

    container.appendChild(status);
  }

  /* BOTÓN */

  const link = document.createElement("a");

  link.href = `/propiedades/${encodeURIComponent(property._id)}`;

  link.textContent = "Ver propiedad →";

  link.style.display = "block";
  link.style.textAlign = "center";
  link.style.backgroundColor = "#111c2e";
  link.style.color = "#ffffff";
  link.style.borderRadius = "7px";
  link.style.padding = "10px";
  link.style.marginTop = "13px";
  link.style.fontWeight = "600";
  link.style.textDecoration = "none";

  container.appendChild(link);

  return container;
}

/* ========================================= */
/* COMPONENTE DEL MAPA                       */
/* ========================================= */

export default function PublicPropertiesMap({
  properties,
  selectedId,
  onSelect,
  center,
  zoom,
  fitRequest,
  visible,
}: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  const mapRef = useRef<L.Map | null>(null);

  const layerRef = useRef<L.LayerGroup | null>(null);

  const markersRef = useRef(new Map<string, L.Marker>());

  const onSelectRef = useRef(onSelect);

  const initialViewRef = useRef({
    center,
    zoom,
  });

  /* ========================================= */
  /* ACTUALIZAR CALLBACK                       */
  /* ========================================= */

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  /* ========================================= */
  /* INICIALIZAR MAPA                          */
  /* ========================================= */

  useEffect(() => {
    const container = containerRef.current;

    if (!container || mapRef.current) {
      return;
    }

    const mapElement = document.createElement("div");

    mapElement.style.position = "absolute";
    mapElement.style.inset = "0";
    mapElement.style.width = "100%";
    mapElement.style.height = "100%";
    mapElement.style.overflow = "hidden";
    mapElement.style.zIndex = "0";

    container.appendChild(mapElement);

    const initialView = initialViewRef.current;

    const map = L.map(mapElement, {
      center: [initialView.center.lat, initialView.center.lng],

      zoom: initialView.zoom,

      minZoom: 5,

      maxZoom: 19,

      zoomControl: true,

      scrollWheelZoom: true,
    });

    mapRef.current = map;

    L.tileLayer(TILE_URL, {
      maxZoom: 19,

      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    const layer = L.layerGroup().addTo(map);

    layerRef.current = layer;

    map.on("click", () => {
      onSelectRef.current(null);
    });

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize({
        pan: false,
      });
    });

    resizeObserver.observe(container);

    const frame = requestAnimationFrame(() => {
      map.invalidateSize();
    });

    return () => {
      cancelAnimationFrame(frame);

      resizeObserver.disconnect();

      markersRef.current.clear();

      map.remove();

      mapElement.remove();

      mapRef.current = null;

      layerRef.current = null;
    };
  }, []);

  /* ========================================= */
  /* ACTUALIZAR MARCADORES                     */
  /* ========================================= */

  useEffect(() => {
    const layer = layerRef.current;

    if (!layer) {
      return;
    }

    layer.clearLayers();

    markersRef.current.clear();

    properties.forEach((property) => {
      const [lng, lat] = property.location.coordinates;

      if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        return;
      }

      const marker = L.marker([lat, lng], {
        icon: createPriceIcon(property, false),

        title: property.title,

        alt: property.title,

        keyboard: true,

        riseOnHover: true,
      });

      marker.bindPopup(() => createPropertyPopup(property), {
        maxWidth: 260,

        minWidth: 235,

        closeButton: true,

        autoPan: true,
      });

      marker.on("click", () => {
        onSelectRef.current(property._id);
      });

      marker.addTo(layer);

      markersRef.current.set(property._id, marker);
    });
  }, [properties]);

  /* ========================================= */
  /* CENTRAR RESULTADOS                        */
  /* ========================================= */

  useEffect(() => {
    const map = mapRef.current;

    if (!map || !visible) {
      return;
    }

    if (properties.length === 0) {
      map.setView([center.lat, center.lng], zoom);

      return;
    }

    const coordinates: L.LatLngTuple[] = properties.map((property) => {
      const [lng, lat] = property.location.coordinates;

      return [lat, lng];
    });

    if (coordinates.length === 1) {
      map.setView(coordinates[0], 16);

      return;
    }

    const bounds = L.latLngBounds(coordinates);

    if (bounds.isValid()) {
      map.fitBounds(bounds, {
        padding: [55, 55],

        maxZoom: 16,

        animate: false,
      });
    }
  }, [properties, fitRequest, center.lat, center.lng, zoom, visible]);

  /* ========================================= */
  /* PROPIEDAD SELECCIONADA                    */
  /* ========================================= */

  useEffect(() => {
    const map = mapRef.current;

    if (!map) {
      return;
    }

    properties.forEach((property) => {
      const marker = markersRef.current.get(property._id);

      if (!marker) {
        return;
      }

      const selected = property._id === selectedId;

      marker.setIcon(createPriceIcon(property, selected));

      marker.setZIndexOffset(selected ? 1000 : 0);
    });

    if (!selectedId) {
      map.closePopup();

      return;
    }

    if (!visible) {
      return;
    }

    const marker = markersRef.current.get(selectedId);

    if (!marker) {
      return;
    }

    map.panTo(marker.getLatLng(), {
      animate: true,
    });

    marker.openPopup();
  }, [selectedId, properties, visible]);

  /* ========================================= */
  /* AJUSTAR MAPA AL MOSTRARLO                  */
  /* ========================================= */

  useEffect(() => {
    if (!visible) {
      return;
    }

    const frame = requestAnimationFrame(() => {
      mapRef.current?.invalidateSize({
        pan: false,
      });
    });

    return () => cancelAnimationFrame(frame);
  }, [visible]);

  return (
    <div
      ref={containerRef}
      className="
      absolute inset-0 z-0
      h-full w-full min-h-0 min-w-0
      overflow-hidden bg-slate-100
    "
      aria-label="Mapa interactivo de propiedades"
    />
  );
}
