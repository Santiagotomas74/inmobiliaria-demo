"use client";

import { useRef, useState } from "react";

import { Globe, Images } from "lucide-react";

import PropertyImageUploader from "../PropertyImageUploader";
import PropertyVideoUploader from "../PropertyVideoUploader";

import type { StepProps } from "./formTypes";

import { inputClass, labelClass } from "./formStyles";

type Props = StepProps & {
  onBusyChange: (busy: boolean) => void;

  protectedImageIds?: string[];

  protectedVideoId?: string;
};

export default function MultimediaStep({
  data,
  onChange,
  onBusyChange,
  protectedImageIds = [],
  protectedVideoId = "",
}: Props) {
  const [imageBusy, setImageBusy] = useState(false);

  const [videoBusy, setVideoBusy] = useState(false);

  const imageBusyRef = useRef(false);

  const videoBusyRef = useRef(false);

  /* ========================================= */
  /* CONTROL DE CARGA                          */
  /* ========================================= */

  function handleImageBusy(busy: boolean) {
    imageBusyRef.current = busy;

    setImageBusy(busy);

    onBusyChange(imageBusyRef.current || videoBusyRef.current);
  }

  function handleVideoBusy(busy: boolean) {
    videoBusyRef.current = busy;

    setVideoBusy(busy);

    onBusyChange(imageBusyRef.current || videoBusyRef.current);
  }

  return (
    <div className="space-y-8">
      {/* ========================================= */}
      {/* FOTOGRAFÍAS                               */}
      {/* ========================================= */}

      <section className="space-y-4">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <Images size={19} className="text-blue-600" />
            Fotografías de la propiedad
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            Agregá las imágenes que se mostrarán en el catálogo y seleccioná una
            portada.
          </p>
        </div>

        <fieldset
          disabled={videoBusy}
          className={`min-w-0 ${
            videoBusy ? "pointer-events-none opacity-50" : ""
          }`}
        >
          <PropertyImageUploader
            images={data.images}
            mainImage={data.mainImage}
            protectedImageIds={protectedImageIds}
            onChange={(images, mainImage) =>
              onChange({
                images,
                mainImage,
              })
            }
            onBusyChange={handleImageBusy}
          />
        </fieldset>
      </section>

      {/* ========================================= */}
      {/* VIDEO                                     */}
      {/* ========================================= */}

      <section className="border-t border-slate-200 pt-7">
        <PropertyVideoUploader
          videoUrl={data.videoUrl}
          videoPublicId={data.videoPublicId}
          protectedVideoId={protectedVideoId}
          onChange={(videoUrl, videoPublicId) =>
            onChange({
              videoUrl,
              videoPublicId,
            })
          }
          onBusyChange={handleVideoBusy}
          disabled={imageBusy}
        />
      </section>

      {/* ========================================= */}
      {/* RECORRIDO VIRTUAL                         */}
      {/* ========================================= */}

      <section className="space-y-4 border-t border-slate-200 pt-7">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <Globe size={19} className="text-blue-600" />
            Recorrido virtual
            <span className="text-xs font-normal text-slate-400">
              (Opcional)
            </span>
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            Incorporá un recorrido virtual 360° o una presentación interactiva.
          </p>
        </div>

        <label className="block">
          <span className={labelClass}>Enlace del recorrido virtual</span>

          <input
            type="url"
            value={data.virtualTourUrl}
            onChange={(event) =>
              onChange({
                virtualTourUrl: event.target.value,
              })
            }
            placeholder="https://..."
            className={inputClass}
          />

          <p className="mt-2 text-xs text-slate-500">
            Podés utilizar enlaces de Matterport u otras plataformas de
            recorridos virtuales.
          </p>
        </label>
      </section>
    </div>
  );
}
