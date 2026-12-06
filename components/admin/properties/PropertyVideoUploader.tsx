"use client";

import { useRef, useState } from "react";

import {
  Video,
  UploadCloud,
  Trash2,
  LoaderCircle,
  FileVideo,
  RefreshCw,
  CheckCircle2,
  Info,
} from "lucide-react";

import { toast } from "sonner";

import {
  uploadVideo,
  deleteVideo,
  validateVideo,
} from "@/services/videoService";

type Props = {
  videoUrl: string;

  videoPublicId: string;

  protectedVideoId?: string;

  onChange: (videoUrl: string, videoPublicId: string) => void;

  onBusyChange: (busy: boolean) => void;

  disabled?: boolean;
};

export default function PropertyVideoUploader({
  videoUrl,
  videoPublicId,
  protectedVideoId,
  onChange,
  onBusyChange,
  disabled = false,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  const busyRef = useRef(false);

  const [uploading, setUploading] = useState(false);

  const [deleting, setDeleting] = useState(false);

  const [dragging, setDragging] = useState(false);

  const [progress, setProgress] = useState(0);

  const [fileName, setFileName] = useState("");

  const [fileSize, setFileSize] = useState(0);

  const busy = uploading || deleting || disabled;

  /* ========================================= */
  /* SUBIR VIDEO                               */
  /* ========================================= */

  async function handleFile(file: File) {
    if (busyRef.current || disabled) return;

    const validation = validateVideo(file);

    if (validation) {
      toast.error(validation);

      return;
    }

    if (videoUrl) {
      const confirmed = window.confirm("¿Querés reemplazar el video actual?");

      if (!confirmed) return;
    }

    try {
      busyRef.current = true;

      setUploading(true);

      onBusyChange(true);

      setProgress(0);

      setFileName(file.name);

      setFileSize(file.size);

      /* ========================================= */
      /* SUBIR NUEVO VIDEO                         */
      /* ========================================= */

      const uploadedVideo = await uploadVideo(file, setProgress);

      onChange(uploadedVideo.url, uploadedVideo.publicId);

      /* ========================================= */
      /* PROTEGER VIDEO ORIGINAL                   */
      /* ========================================= */

      const isProtected =
        Boolean(videoPublicId) && videoPublicId === protectedVideoId;

      /* ========================================= */
      /* ELIMINAR VIDEO TEMPORAL ANTERIOR          */
      /* ========================================= */

      if (
        videoPublicId &&
        videoPublicId !== uploadedVideo.publicId &&
        !isProtected
      ) {
        try {
          await deleteVideo(videoPublicId);
        } catch {
          toast.warning(
            "El nuevo video se cargó, pero no se pudo eliminar el anterior",
          );
        }
      }

      /* NOTIFICACIÓN */

      if (isProtected) {
        toast.success(
          "Video cargado. El anterior se eliminará al guardar los cambios",
        );
      } else {
        toast.success("Video cargado correctamente");
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "No se pudo subir el video",
      );
    } finally {
      busyRef.current = false;

      setUploading(false);

      onBusyChange(false);

      setProgress(0);

      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  }

  /* ========================================= */
  /* ELIMINAR VIDEO                            */
  /* ========================================= */

  async function handleDelete() {
    if (busyRef.current || disabled || !videoUrl) {
      return;
    }

    const isProtected =
      Boolean(videoPublicId) && videoPublicId === protectedVideoId;

    const confirmed = window.confirm(
      isProtected
        ? "¿Querés quitar el video? Se eliminará definitivamente al guardar los cambios."
        : "¿Estás seguro de que querés eliminar el video?",
    );

    if (!confirmed) return;

    try {
      busyRef.current = true;

      setDeleting(true);

      onBusyChange(true);

      /* ========================================= */
      /* ELIMINAR SOLO VIDEOS NO PROTEGIDOS        */
      /* ========================================= */

      if (videoPublicId && !isProtected) {
        await deleteVideo(videoPublicId);
      }

      /* LIMPIAR FORMULARIO */

      onChange("", "");

      setFileName("");

      setFileSize(0);

      /* NOTIFICACIÓN */

      if (isProtected) {
        toast.info("El video se eliminará al guardar los cambios");
      } else {
        toast.success("Video eliminado correctamente");
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "No se pudo eliminar el video",
      );
    } finally {
      busyRef.current = false;

      setDeleting(false);

      onBusyChange(false);
    }
  }

  /* ========================================= */
  /* RENDERIZADO                               */
  /* ========================================= */

  return (
    <div className="space-y-4">
      {/* ENCABEZADO */}

      <div>
        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
          <Video size={19} className="text-blue-600" />
          Video de la propiedad
          <span className="text-xs font-normal text-slate-400">(Opcional)</span>
        </h3>

        <p className="mt-1 text-xs text-slate-500">
          Agregá un recorrido en video para mostrar los espacios y
          características de la propiedad.
        </p>
      </div>

      {/* INPUT OCULTO */}

      <input
        ref={inputRef}
        type="file"
        accept=".mp4,.mov,.webm,video/mp4,video/quicktime,video/webm"
        hidden
        disabled={busy}
        onChange={(event) => {
          const file = event.target.files?.[0];

          event.target.value = "";

          if (file) {
            void handleFile(file);
          }
        }}
      />

      {/* PROGRESO DE SUBIDA */}

      {uploading ? (
        <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
              <FileVideo size={27} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-800">
                {fileName}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {(fileSize / (1024 * 1024)).toFixed(2)} MB
              </p>
            </div>

            <span className="text-sm font-bold text-blue-600">{progress}%</span>
          </div>

          <div
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Progreso de subida del video"
            className="mt-5 h-2 overflow-hidden rounded-full bg-blue-100"
          >
            <div
              className="h-full rounded-full bg-blue-600 transition-all duration-300"
              style={{
                width: `${progress}%`,
              }}
            />
          </div>

          <div className="mt-3 flex items-center gap-2 text-xs text-blue-700">
            <LoaderCircle size={15} className="animate-spin" />

            {progress === 100
              ? "Procesando video en Cloudinary..."
              : "Subiendo video a Cloudinary..."}
          </div>

          <p className="mt-2 text-[11px] text-slate-500">
            No cierres esta página mientras se está cargando el video.
          </p>
        </div>
      ) : videoUrl ? (
        /* VIDEO CARGADO */

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex aspect-video items-center justify-center bg-slate-950">
            <video
              key={videoUrl}
              src={videoUrl}
              controls
              playsInline
              preload="metadata"
              className="h-full w-full object-contain"
            >
              Tu navegador no admite la reproducción de videos.
            </video>
          </div>

          <div className="space-y-4 p-4">
            <div className="flex items-center gap-2 text-sm font-medium text-emerald-600">
              <CheckCircle2 size={18} />
              Video cargado correctamente
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={busy}
                onClick={() => inputRef.current?.click()}
                className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50"
              >
                <RefreshCw size={15} />
                Reemplazar video
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  void handleDelete();
                }}
                className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-100 disabled:opacity-50"
              >
                {deleting ? (
                  <LoaderCircle size={15} className="animate-spin" />
                ) : (
                  <Trash2 size={15} />
                )}

                {deleting ? "Eliminando..." : "Eliminar video"}
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* ÁREA DE CARGA */

        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          onDragOver={(event) => {
            event.preventDefault();

            if (!busy) {
              setDragging(true);
            }
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();

            setDragging(false);

            if (busy) return;

            const file = event.dataTransfer.files[0];

            if (file) {
              void handleFile(file);
            }
          }}
          className={`
            flex min-h-[210px] w-full
            flex-col items-center
            justify-center rounded-xl
            border-2 border-dashed p-6
            transition-colors
            disabled:cursor-not-allowed
            disabled:opacity-50
            ${
              dragging
                ? "border-blue-500 bg-blue-50"
                : "border-slate-300 bg-slate-50 hover:border-blue-400 hover:bg-blue-50/50"
            }
          `}
        >
          <div className="rounded-xl bg-blue-100 p-4 text-blue-600">
            <UploadCloud size={30} />
          </div>

          <p className="mt-4 text-sm font-semibold text-slate-700">
            Arrastrá el video aquí
          </p>

          <p className="mt-1 text-xs text-slate-500">
            o hacé clic para seleccionar un archivo
          </p>

          <p className="mt-3 text-[11px] text-slate-400">
            MP4, MOV o WEBM · Máximo 100 MB
          </p>
        </button>
      )}

      {/* INFORMACIÓN */}

      <div className="flex items-start gap-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
        <Info size={16} className="mt-0.5 shrink-0 text-blue-600" />

        <p>
          Recomendamos utilizar videos en formato MP4, con resolución de hasta
          1080p, para mejorar la velocidad de reproducción y reducir el consumo
          de datos.
        </p>
      </div>
    </div>
  );
}
