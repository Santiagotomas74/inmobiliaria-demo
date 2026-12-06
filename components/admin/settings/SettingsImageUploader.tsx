"use client";

import { useRef, useState } from "react";

import {
  ImagePlus,
  UploadCloud,
  LoaderCircle,
  Trash2,
  RefreshCw,
} from "lucide-react";

import { toast } from "sonner";

import { uploadImage, deleteImage } from "@/services/uploadService";

import type { SettingsImage } from "@/types/settings";

type Props = {
  label: string;

  description?: string;

  value: SettingsImage;

  onChange: (image: SettingsImage) => void;

  onBusyChange: (busy: boolean) => void;

  protectedIds: string[];

  variant?: "logo" | "favicon" | "cover";

  disabled?: boolean;
};

const MAX_SIZE = 4 * 1024 * 1024;

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function SettingsImageUploader({
  label,
  description,
  value,
  onChange,
  onBusyChange,
  protectedIds,
  variant = "logo",
  disabled = false,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  const busyRef = useRef(false);

  const [loading, setLoading] = useState(false);

  const busy = loading || disabled;

  /* ========================================= */
  /* ELIMINAR IMAGEN TEMPORAL                  */
  /* ========================================= */

  async function removeTemporaryImage(publicId: string) {
    if (!publicId || protectedIds.includes(publicId)) {
      return;
    }

    try {
      await deleteImage(publicId);
    } catch {
      toast.warning("No se pudo eliminar una imagen temporal");
    }
  }

  /* ========================================= */
  /* SUBIR IMAGEN                              */
  /* ========================================= */

  async function handleUpload(file?: File) {
    if (!file || busy || busyRef.current) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error("Seleccioná una imagen JPG, PNG o WEBP");

      return;
    }

    if (file.size > MAX_SIZE || file.size === 0) {
      toast.error("La imagen debe pesar entre 1 byte y 4 MB");

      return;
    }

    try {
      busyRef.current = true;

      setLoading(true);

      onBusyChange(true);

      const image = await uploadImage(file);

      onChange(image);

      if (value.publicId !== image.publicId) {
        await removeTemporaryImage(value.publicId);
      }

      toast.success("Imagen cargada correctamente");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "No se pudo cargar la imagen",
      );
    } finally {
      busyRef.current = false;

      setLoading(false);

      onBusyChange(false);

      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  }

  /* ========================================= */
  /* QUITAR IMAGEN                             */
  /* ========================================= */

  async function handleRemove() {
    if (busy || busyRef.current) return;

    try {
      busyRef.current = true;

      setLoading(true);

      onBusyChange(true);

      await removeTemporaryImage(value.publicId);

      onChange({
        url: "",
        publicId: "",
      });

      toast.info("Imagen quitada. Guardá los cambios.");
    } finally {
      busyRef.current = false;

      setLoading(false);

      onBusyChange(false);
    }
  }

  const previewClass =
    variant === "cover"
      ? "h-52 w-full object-cover"
      : variant === "favicon"
        ? "h-20 w-20 object-contain"
        : "h-32 w-full object-contain";

  return (
    <div>
      <p className="text-xs font-semibold text-slate-700">{label}</p>

      {description && (
        <p className="mb-3 mt-1 text-xs text-slate-500">{description}</p>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        disabled={busy}
        onChange={(event) => void handleUpload(event.target.files?.[0])}
      />

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
        {loading ? (
          <div className="flex min-h-36 flex-col items-center justify-center gap-3">
            <LoaderCircle size={28} className="animate-spin text-blue-600" />

            <p className="text-xs text-slate-500">Procesando imagen...</p>
          </div>
        ) : value.url ? (
          <>
            <div className="flex items-center justify-center p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={value.url} alt={label} className={previewClass} />
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-200 bg-white p-3">
              <button
                type="button"
                disabled={busy}
                onClick={() => inputRef.current?.click()}
                className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                <RefreshCw size={14} />
                Reemplazar
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={() => void handleRemove()}
                className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-100 disabled:opacity-50"
              >
                <Trash2 size={14} />
                Quitar
              </button>
            </div>
          </>
        ) : (
          <button
            type="button"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
            className="flex min-h-36 w-full flex-col items-center justify-center gap-2 p-5 text-slate-500 hover:bg-blue-50/50 disabled:opacity-50"
          >
            <ImagePlus size={30} className="text-slate-400" />

            <span className="flex items-center gap-2 text-xs font-semibold text-blue-600">
              <UploadCloud size={16} />
              Seleccionar imagen
            </span>

            <span className="text-[11px] text-slate-400">
              JPG, PNG o WEBP · Máximo 4 MB
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
