"use client";

import {
  MapPin,
  BedDouble,
  Bath,
  Ruler,
  House,
  ImageOff,
  Eye,
  Star,
  Video,
} from "lucide-react";

import type { StepProps, PropertyFormData } from "./formTypes";

import { inputClass, labelClass } from "./formStyles";

export default function PublishStep({ data, onChange }: StepProps) {
  const features = [
    {
      icon: House,
      value: data.rooms,
      label: "Ambientes",
    },
    {
      icon: BedDouble,
      value: data.bedrooms,
      label: "Dormitorios",
    },
    {
      icon: Bath,
      value: data.bathrooms,
      label: "Baños",
    },
    {
      icon: Ruler,
      value: `${data.surfaceTotal} m²`,
      label: "Superficie",
    },
  ];

  return (
    <div className="space-y-6">
      {/* VISTA PREVIA */}

      <div>
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800">
          <Eye size={18} className="text-blue-600" />
          Vista previa de la publicación
        </h3>

        <div className="max-w-2xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="relative flex aspect-video items-center justify-center overflow-hidden bg-slate-100">
            {data.mainImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={data.mainImage}
                alt={data.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <ImageOff size={48} className="text-slate-300" />
            )}

            <span className="absolute left-3 top-3 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold capitalize text-white">
              {data.operation.replaceAll("_", " ")}
            </span>

            {data.featured && (
              <span className="absolute right-3 top-3 flex items-center gap-1 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white">
                <Star size={13} fill="currentColor" />
                Destacada
              </span>
            )}
          </div>

          <div className="p-5">
            <p className="text-xs font-medium uppercase text-slate-500">
              {data.type}
            </p>

            <p className="mt-2 text-2xl font-bold text-slate-900">
              {data.priceOnRequest
                ? "Consultar precio"
                : `${data.currency} ${data.price.toLocaleString("es-AR")}`}
            </p>

            <h2 className="mt-2 text-lg font-semibold text-slate-800">
              {data.title}
            </h2>

            <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
              <MapPin size={15} />
              {data.showExactLocation && `${data.address}, `}
              {data.city}, {data.province}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-4 border-y border-slate-100 py-4 sm:grid-cols-4">
              {features.map((feature) => {
                const Icon = feature.icon;

                return (
                  <div key={feature.label} className="text-center">
                    <Icon size={20} className="mx-auto text-slate-500" />

                    <p className="mt-1 text-sm font-semibold text-slate-800">
                      {feature.value}
                    </p>

                    <p className="mt-1 text-[11px] text-slate-500">
                      {feature.label}
                    </p>
                  </div>
                );
              })}
            </div>

            <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-600">
              {data.description}
            </p>
          </div>
        </div>
      </div>
      {/* VIDEO DE LA PROPIEDAD */}

      {data.videoUrl && (
        <section className="space-y-3 border-t border-slate-200 pt-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <Video size={18} className="text-blue-600" />
            Video de la propiedad
          </h3>

          <div className="max-w-2xl overflow-hidden rounded-xl border border-slate-200 bg-slate-950">
            <video
              src={data.videoUrl}
              controls
              playsInline
              preload="metadata"
              className="aspect-video w-full object-contain"
            >
              Tu navegador no admite la reproducción de videos.
            </video>
          </div>

          <p className="text-xs text-slate-500">
            Este video estará disponible en la página de detalle de la
            propiedad.
          </p>
        </section>
      )}

      {/* ESTADO */}

      <div className="border-t border-slate-200 pt-5">
        <label className="block max-w-md">
          <span className={labelClass}>Estado comercial</span>

          <select
            value={data.status}
            onChange={(event) =>
              onChange({
                status: event.target.value as PropertyFormData["status"],
              })
            }
            className={inputClass}
          >
            <option value="disponible">Disponible</option>
            <option value="reservada">Reservada</option>
            <option value="vendida">Vendida</option>
            <option value="alquilada">Alquilada</option>
          </select>
        </label>
      </div>

      {/* VISIBILIDAD */}

      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4">
        <input
          type="checkbox"
          checked={data.active}
          onChange={(event) =>
            onChange({
              active: event.target.checked,
            })
          }
          className="mt-1 h-4 w-4 accent-blue-600"
        />

        <div>
          <p className="text-sm font-semibold text-slate-800">
            Publicación activa
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Permitir que la propiedad aparezca en el catálogo público según su
            estado comercial. Si desactivás esta opción, se guardará como
            publicación oculta.
          </p>
        </div>
      </label>

      {/* DESTACADA */}

      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4">
        <input
          type="checkbox"
          checked={data.featured}
          onChange={(event) =>
            onChange({
              featured: event.target.checked,
            })
          }
          className="mt-1 h-4 w-4 accent-blue-600"
        />

        <div>
          <p className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <Star size={17} className="text-amber-500" />
            Propiedad destacada
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Darle mayor visibilidad dentro de la sección de propiedades
            destacadas de la página principal.
          </p>
        </div>
      </label>
    </div>
  );
}
