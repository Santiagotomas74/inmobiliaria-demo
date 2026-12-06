"use client";

import { useEffect, useMemo, useRef } from "react";

import L from "leaflet";

import { LocateFixed } from "lucide-react";

import "leaflet/dist/leaflet.css";

import { MAP_CONFIG } from "@/config/map";

import type { MapProperty } from "@/types/map";

type Props = {
  properties: MapProperty[];
  fitRequest: number;
};

/* ========================================= */
/* COLORES DE OPERACIONES                    */
/* ========================================= */

const OPERATION_COLORS = {
  venta: "#2563eb",
  alquiler: "#059669",
  alquiler_temporario: "#d97706",
};

const OPERATION_LABELS = {
  venta: "Venta",
  alquiler: "Alquiler",
  alquiler_temporario: "Alquiler temporario",
};

const STATUS_LABELS = {
  disponible: "Disponible",
  reservada: "Reservada",
  vendida: "Vendida",
  alquilada: "Alquilada",
};

const STATUS_STYLES = {
  disponible: "bg-emerald-50 text-emerald-700",
  reservada: "bg-amber-50 text-amber-700",
  vendida: "bg-blue-50 text-blue-700",
  alquilada: "bg-purple-50 text-purple-700",
};

/* ========================================= */
/* FORMATEAR PRECIO                          */
/* ========================================= */

function formatPrice(property: MapProperty) {
  if (property.priceOnRequest) {
    return "Consultar";
  }

  const price = new Intl.NumberFormat("es-AR", {
    maximumFractionDigits: 2,
  }).format(property.price);

  return property.currency === "USD" ? `USD ${price}` : `$ ${price}`;
}

/* ========================================= */
/* OBTENER COORDENADAS                       */
/* ========================================= */

function getCoordinates(property: MapProperty): L.LatLngTuple {
  return [property.location.coordinates[1], property.location.coordinates[0]];
}

/* ========================================= */
/* CREAR MARCADOR PERSONALIZADO              */
/* ========================================= */

function createPropertyIcon(property: MapProperty) {
  const color = property.active
    ? OPERATION_COLORS[property.operation]
    : "#64748b";

  const price = formatPrice(property);

  const width = Math.max(88, price.length * 7 + 24);

  const element = document.createElement("div");

  Object.assign(element.style, {
    position: "relative",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    width: `${width}px`,
    height: "30px",
    borderRadius: "20px",
    border: "2px solid white",
    background: color,
    color: "white",
    fontSize: "11px",
    fontWeight: "700",
    whiteSpace: "nowrap",
    boxShadow: "0 3px 8px rgba(0,0,0,.22)",
  });

  element.textContent = price;

  const arrow = document.createElement("div");

  Object.assign(arrow.style, {
    position: "absolute",
    bottom: "-7px",
    left: "calc(50% - 6px)",
    width: "0",
    height: "0",
    borderLeft: "6px solid transparent",
    borderRight: "6px solid transparent",
    borderTop: `7px solid ${color}`,
  });

  element.appendChild(arrow);

  return L.divIcon({
    className: "property-price-marker",

    html: element,

    iconSize: [width, 37],

    iconAnchor: [width / 2, 37],

    popupAnchor: [0, -38],
  });
}

/* ========================================= */
/* CREAR ELEMENTO HTML                       */
/* ========================================= */

function createElement<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);

  element.className = className;

  if (text !== undefined) {
    element.textContent = text;
  }

  return element;
}

/* ========================================= */
/* CREAR POPUP DE PROPIEDAD                  */
/* ========================================= */

function createPropertyPopup(property: MapProperty) {
  const container = createElement("div", "overflow-hidden");

  /* ========================================= */
  /* IMAGEN                                    */
  /* ========================================= */

  if (property.mainImage) {
    const image = createElement("img", "h-32 w-full rounded-lg object-cover");

    image.src = property.mainImage;

    image.alt = property.title;

    image.loading = "lazy";

    container.appendChild(image);
  } else {
    const placeholder = createElement(
      "div",
      "flex h-32 items-center justify-center rounded-lg bg-slate-100 text-xs text-slate-400",
      "Sin fotografía",
    );

    container.appendChild(placeholder);
  }

  /* ========================================= */
  /* ESTADOS                                   */
  /* ========================================= */

  const badges = createElement("div", "mt-3 flex flex-wrap gap-1.5");

  const status = createElement(
    "span",
    `rounded-md px-2 py-1 text-[10px] font-semibold ${
      STATUS_STYLES[property.status]
    }`,
    STATUS_LABELS[property.status],
  );

  badges.appendChild(status);

  const operation = createElement(
    "span",
    "rounded-md bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-600",
    OPERATION_LABELS[property.operation],
  );

  badges.appendChild(operation);

  if (!property.active) {
    const inactive = createElement(
      "span",
      "rounded-md bg-red-50 px-2 py-1 text-[10px] font-semibold text-red-600",
      "Desactivada",
    );

    badges.appendChild(inactive);
  }

  container.appendChild(badges);

  /* ========================================= */
  /* TÍTULO                                    */
  /* ========================================= */

  const title = createElement(
    "h3",
    "mt-3 text-sm font-bold leading-snug text-slate-900",
    property.title,
  );

  container.appendChild(title);

  /* ========================================= */
  /* DIRECCIÓN                                 */
  /* ========================================= */

  const address = createElement(
    "div",
    "mt-2 text-xs leading-relaxed text-slate-500",
    `${property.address}, ${property.city}`,
  );

  container.appendChild(address);

  /* ========================================= */
  /* PRECIO                                    */
  /* ========================================= */

  const price = createElement(
    "div",
    "mt-3 text-lg font-bold text-blue-600",
    formatPrice(property),
  );

  container.appendChild(price);

  /* ========================================= */
  /* CARACTERÍSTICAS                           */
  /* ========================================= */

  const features = createElement(
    "div",
    "mt-3 flex flex-wrap items-center gap-3 border-y border-slate-100 py-3 text-xs text-slate-500",
  );

  const bedrooms = createElement(
    "span",
    "flex items-center gap-1",
    `${property.bedrooms ?? 0} dorm.`,
  );

  const bathrooms = createElement(
    "span",
    "flex items-center gap-1",
    `${property.bathrooms ?? 0} baños`,
  );

  const surface = createElement(
    "span",
    "flex items-center gap-1",
    `${property.surfaceTotal ?? 0} m²`,
  );

  features.append(bedrooms, bathrooms, surface);

  container.appendChild(features);

  /* ========================================= */
  /* EDITAR PROPIEDAD                          */
  /* ========================================= */

  const editLink = createElement(
    "a",
    "mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2.5 text-xs font-semibold !text-white transition-colors hover:bg-blue-700",
    "Editar propiedad",
  );

  editLink.href = `/admin/propiedades/${encodeURIComponent(
    property._id,
  )}/editar`;

  container.appendChild(editLink);

  return container;
}

/* ========================================= */
/* COMPONENTE PRINCIPAL                      */
/* ========================================= */

export default function AdminPropertiesMap({ properties, fitRequest }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  const mapRef = useRef<L.Map | null>(null);

  const markersRef = useRef<L.LayerGroup | null>(null);

  /* ========================================= */
  /* VALIDAR COORDENADAS                       */
  /* ========================================= */

  const validProperties = useMemo(
    () =>
      properties.filter((property) => {
        const coordinates = property.location?.coordinates;

        if (!Array.isArray(coordinates) || coordinates.length !== 2) {
          return false;
        }

        const [lng, lat] = coordinates;

        return (
          Number.isFinite(lat) &&
          Number.isFinite(lng) &&
          Math.abs(lat) <= 90 &&
          Math.abs(lng) <= 180
        );
      }),
    [properties],
  );

  /* ========================================= */
  /* INICIALIZAR MAPA                          */
  /* ========================================= */

  useEffect(() => {
    const container = containerRef.current;

    if (!container || mapRef.current) {
      return;
    }

    /*
      Creamos un elemento DOM exclusivo
      para cada instancia de Leaflet.
    */

    const mapElement = document.createElement("div");

    mapElement.style.width = "100%";

    mapElement.style.height = "100%";

    container.appendChild(mapElement);

    /* CREAR MAPA */

    const map = L.map(mapElement, {
      center: [MAP_CONFIG.center.lat, MAP_CONFIG.center.lng],

      zoom: MAP_CONFIG.zoom,

      minZoom: MAP_CONFIG.minZoom,

      maxZoom: MAP_CONFIG.maxZoom,

      scrollWheelZoom: true,

      zoomControl: true,
    });

    mapRef.current = map;

    /* CAPA DE OPENSTREETMAP */

    L.tileLayer(MAP_CONFIG.tileUrl, {
      attribution: MAP_CONFIG.attribution,

      maxZoom: MAP_CONFIG.maxZoom,
    }).addTo(map);

    /* GRUPO DE MARCADORES */

    const markers = L.layerGroup().addTo(map);

    markersRef.current = markers;

    /* CONTROLAR TAMAÑO DEL MAPA */

    const observer = new ResizeObserver(() => {
      if (mapRef.current === map) {
        map.invalidateSize({
          pan: false,
        });
      }
    });

    observer.observe(container);

    const frame = requestAnimationFrame(() => {
      if (mapRef.current === map) {
        map.invalidateSize({
          pan: false,
        });
      }
    });

    /* ========================================= */
    /* DESTRUIR MAPA AL DESMONTAR                 */
    /* ========================================= */

    return () => {
      cancelAnimationFrame(frame);

      observer.disconnect();

      markers.clearLayers();

      map.remove();

      mapElement.remove();

      markersRef.current = null;

      mapRef.current = null;
    };
  }, []);

  /* ========================================= */
  /* ACTUALIZAR MARCADORES                     */
  /* ========================================= */

  useEffect(() => {
    const markers = markersRef.current;

    if (!markers) return;

    /*
      Limpiamos únicamente los marcadores.
      No destruimos ni recreamos el mapa.
    */

    markers.clearLayers();

    validProperties.forEach((property) => {
      const marker = L.marker(getCoordinates(property), {
        icon: createPropertyIcon(property),

        title: property.title,

        alt: property.title,
      });

      marker.bindPopup(createPropertyPopup(property), {
        minWidth: 245,

        maxWidth: 280,

        closeButton: true,
      });

      marker.addTo(markers);
    });
  }, [validProperties]);

  /* ========================================= */
  /* AJUSTAR MAPA A LAS PROPIEDADES            */
  /* ========================================= */

  useEffect(() => {
    const map = mapRef.current;

    if (!map || validProperties.length === 0) {
      return;
    }

    map.invalidateSize({
      pan: false,
    });

    if (validProperties.length === 1) {
      map.setView(
        getCoordinates(validProperties[0]),

        MAP_CONFIG.propertyZoom,

        {
          animate: false,
        },
      );

      return;
    }

    const bounds = L.latLngBounds(validProperties.map(getCoordinates));

    map.fitBounds(bounds, {
      padding: [60, 60],

      maxZoom: 16,

      animate: false,
    });
  }, [validProperties, fitRequest]);

  /* ========================================= */
  /* VOLVER A UBICACIÓN INICIAL                */
  /* ========================================= */

  function resetMap() {
    const map = mapRef.current;

    if (!map) return;

    map.setView(
      [MAP_CONFIG.center.lat, MAP_CONFIG.center.lng],

      MAP_CONFIG.zoom,
    );
  }

  /* ========================================= */
  /* RENDERIZADO                               */
  /* ========================================= */

  return (
    <div className="relative isolate h-full w-full">
      {/* CONTENEDOR EXCLUSIVO DE LEAFLET */}

      <div ref={containerRef} className="h-full w-full" />

      {/* VOLVER A UBICACIÓN INICIAL */}

      <button
        type="button"
        title="Volver a la ubicación inicial"
        aria-label="Volver a la ubicación inicial"
        onClick={resetMap}
        className="absolute right-3 top-3 z-[500] flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-md transition-colors hover:bg-slate-50"
      >
        <LocateFixed size={20} />
      </button>
    </div>
  );
}
