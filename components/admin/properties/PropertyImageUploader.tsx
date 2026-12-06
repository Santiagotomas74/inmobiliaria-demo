"use client";

import { useRef, useState } from "react";

import {
  ImagePlus,
  UploadCloud,
  LoaderCircle,
  Trash2,
  Star,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { toast } from "sonner";

import {
  uploadImage,
  deleteImage,
  type UploadedImage,
} from "@/services/uploadService";

type Props = {
  images: UploadedImage[];

  mainImage: string;

  protectedImageIds?: string[];

  onChange: (images: UploadedImage[], mainImage: string) => void;

  onBusyChange: (busy: boolean) => void;
};

const MAX_IMAGES = 20;

export default function PropertyImageUploader({
  images,
  mainImage,
  protectedImageIds = [],
  onChange,
  onBusyChange,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  const busyRef = useRef(false);

  const [uploading, setUploading] = useState(false);

  const [dragging, setDragging] = useState(false);

  const [progress, setProgress] = useState("");

  /* ========================================= */
  /* SUBIR IMÁGENES                            */
  /* ========================================= */

  async function handleFiles(files: File[]) {
    if (busyRef.current || files.length === 0) return;

    const available = MAX_IMAGES - images.length;

    if (available <= 0) {
      toast.error("Alcanzaste el máximo de 20 imágenes");

      return;
    }

    if (files.length > available) {
      toast.info(`Solo se cargarán ${available} imágenes adicionales`);
    }

    const selectedFiles = files.slice(0, available);

    const updatedImages = [...images];

    let cover = mainImage;

    try {
      busyRef.current = true;

      setUploading(true);

      onBusyChange(true);

      for (let index = 0; index < selectedFiles.length; index++) {
        const file = selectedFiles[index];

        setProgress(`Subiendo ${index + 1} de ${selectedFiles.length}`);

        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
          toast.error(`${file.name}: formato no permitido`);

          continue;
        }

        if (file.size > 10 * 1024 * 1024) {
          toast.error(`${file.name}: supera los 10 MB`);

          continue;
        }

        try {
          const image = await uploadImage(file);

          updatedImages.push(image);

          if (!cover) {
            cover = image.url;
          }

          onChange([...updatedImages], cover);
        } catch (error) {
          toast.error(
            error instanceof Error
              ? error.message
              : `Error al subir ${file.name}`,
          );
        }
      }

      const uploaded = updatedImages.length - images.length;

      if (uploaded > 0) {
        toast.success(`${uploaded} imágenes cargadas correctamente`);
      }
    } finally {
      busyRef.current = false;

      setUploading(false);

      setProgress("");

      onBusyChange(false);

      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  }

  /* ========================================= */
  /* ELIMINAR IMAGEN                           */
  /* ========================================= */

  /* ========================================= */
  /* ELIMINAR IMAGEN                           */
  /* ========================================= */

  async function handleDelete(image: UploadedImage) {
    if (busyRef.current) return;

    const isProtected =
      Boolean(image.publicId) && protectedImageIds.includes(image.publicId);

    try {
      busyRef.current = true;

      setUploading(true);

      onBusyChange(true);

      setProgress(isProtected ? "Quitando imagen..." : "Eliminando imagen...");

      /* ========================================= */
      /* ELIMINAR SOLO SI NO ES UNA IMAGEN ORIGINAL */
      /* ========================================= */

      if (image.publicId && !isProtected) {
        await deleteImage(image.publicId);
      }

      /* ACTUALIZAR GALERÍA */

      const remaining = images.filter((item) => item.url !== image.url);

      /* ACTUALIZAR PORTADA */

      const newCover =
        mainImage === image.url ? remaining[0]?.url || "" : mainImage;

      onChange(remaining, newCover);

      /* NOTIFICACIÓN */

      if (isProtected) {
        toast.info("La imagen se eliminará al guardar los cambios");
      } else {
        toast.success("Imagen eliminada");
      }
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "No se pudo eliminar la imagen",
      );
    } finally {
      busyRef.current = false;

      setUploading(false);

      setProgress("");

      onBusyChange(false);
    }
  }

  /* ========================================= */
  /* CAMBIAR ORDEN                             */
  /* ========================================= */

  function moveImage(index: number, direction: -1 | 1) {
    if (busyRef.current) return;

    const nextIndex = index + direction;

    if (nextIndex < 0 || nextIndex >= images.length) {
      return;
    }

    const updated = [...images];

    [updated[index], updated[nextIndex]] = [updated[nextIndex], updated[index]];

    onChange(updated, mainImage);
  }

  return (
    <div className="space-y-5">
      {/* SELECTOR DE ARCHIVOS */}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        hidden
        onChange={(event) => {
          void handleFiles(Array.from(event.target.files || []));
        }}
      />

      {/* ÁREA DE CARGA */}

      <button
        type="button"
        disabled={uploading || images.length >= MAX_IMAGES}
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();

          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();

          setDragging(false);

          void handleFiles(Array.from(event.dataTransfer.files));
        }}
        className={`
          flex min-h-[190px] w-full flex-col
          items-center justify-center rounded-xl
          border-2 border-dashed p-6
          transition-colors disabled:cursor-not-allowed
          disabled:opacity-60
          ${
            dragging
              ? "border-blue-500 bg-blue-50"
              : "border-slate-300 bg-slate-50 hover:border-blue-400 hover:bg-blue-50/50"
          }
        `}
      >
        {uploading ? (
          <>
            <LoaderCircle size={32} className="animate-spin text-blue-600" />

            <p className="mt-3 text-sm font-semibold text-slate-700">
              {progress}
            </p>
          </>
        ) : (
          <>
            <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
              <UploadCloud size={28} />
            </div>

            <p className="mt-3 text-sm font-semibold text-slate-700">
              Arrastrá las imágenes aquí
            </p>

            <p className="mt-1 text-xs text-slate-500">
              o hacé clic para seleccionar archivos
            </p>

            <p className="mt-3 text-[11px] text-slate-400">
              JPG, PNG o WEBP · Máximo 10 MB por imagen
            </p>
          </>
        )}
      </button>

      {/* CONTADOR */}

      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
          <ImagePlus size={17} />
          Fotografías
        </h3>

        <span className="text-xs text-slate-500">
          {images.length} / {MAX_IMAGES}
        </span>
      </div>

      {/* GALERÍA */}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
        {images.map((image, index) => {
          const isCover = mainImage === image.url;

          return (
            <div
              key={image.url}
              className={`
                overflow-hidden rounded-xl border
                bg-white shadow-sm
                ${
                  isCover
                    ? "border-blue-500 ring-2 ring-blue-100"
                    : "border-slate-200"
                }
              `}
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image.url}
                  alt={`Fotografía ${index + 1}`}
                  className="h-full w-full object-cover"
                />

                {isCover && (
                  <span className="absolute left-2 top-2 rounded-md bg-blue-600 px-2 py-1 text-[10px] font-semibold text-white">
                    Portada
                  </span>
                )}

                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => {
                    void handleDelete(image);
                  }}
                  aria-label="Eliminar fotografía"
                  className="absolute right-2 top-2 rounded-lg bg-white/95 p-2 text-red-600 shadow-sm hover:bg-red-50 disabled:opacity-50"
                >
                  <Trash2 size={15} />
                </button>
              </div>

              <div className="flex items-center justify-between gap-1 p-2">
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => onChange(images, image.url)}
                  className={`
                    flex items-center gap-1 rounded-lg
                    p-1.5 text-[10px] font-medium
                    ${
                      isCover
                        ? "text-amber-600"
                        : "text-slate-500 hover:bg-slate-100"
                    }
                  `}
                >
                  <Star size={15} fill={isCover ? "currentColor" : "none"} />
                  Portada
                </button>

                <div className="flex items-center">
                  <button
                    type="button"
                    disabled={index === 0 || uploading}
                    onClick={() => moveImage(index, -1)}
                    aria-label="Mover imagen hacia atrás"
                    className="rounded p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                  >
                    <ChevronLeft size={17} />
                  </button>

                  <button
                    type="button"
                    disabled={index === images.length - 1 || uploading}
                    onClick={() => moveImage(index, 1)}
                    aria-label="Mover imagen hacia adelante"
                    className="rounded p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                  >
                    <ChevronRight size={17} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
