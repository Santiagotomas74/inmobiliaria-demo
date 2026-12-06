"use client";

import { useEffect, useRef } from "react";

import { Trash2, X, LoaderCircle, AlertTriangle } from "lucide-react";

import type { Property } from "@/types/property";

type Props = {
  property: Property | null;
  loading: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

export default function DeletePropertyModal({
  property,
  loading,
  onClose,
  onConfirm,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (property && !dialog.open) {
      dialog.showModal();
    } else if (!property && dialog.open) {
      dialog.close();
    }
  }, [property]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="delete-property-title"
      onCancel={(event) => {
        event.preventDefault();

        if (!loading) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !loading) {
          onClose();
        }
      }}
      className="
        fixed inset-0 m-auto
        w-[calc(100%-32px)] max-w-md
        overflow-hidden rounded-2xl
        border border-slate-200 bg-white
        p-0 text-slate-900 shadow-2xl
        backdrop:bg-slate-950/50
        backdrop:backdrop-blur-sm
      "
    >
      {property && (
        <>
          <div className="flex items-start justify-between p-6 pb-0">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <Trash2 size={24} />
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={onClose}
              aria-label="Cerrar ventana"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 disabled:opacity-50"
            >
              <X size={20} />
            </button>
          </div>

          <div className="p-6">
            <h2
              id="delete-property-title"
              className="text-lg font-bold text-slate-900"
            >
              Eliminar propiedad
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              ¿Estás seguro de que querés eliminar la siguiente propiedad?
            </p>

            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-800">
                {property.title}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {property.address}, {property.city}
              </p>

              <p className="mt-2 text-sm font-semibold text-slate-700">
                {property.priceOnRequest
                  ? "Consultar precio"
                  : `${property.currency} ${property.price.toLocaleString(
                      "es-AR",
                    )}`}
              </p>
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3">
              <AlertTriangle
                size={17}
                className="mt-0.5 shrink-0 text-amber-600"
              />

              <p className="text-xs leading-relaxed text-amber-800">
                Esta acción es permanente y no se puede deshacer. Si solamente
                querés ocultar la propiedad, podés desactivarla.
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 bg-slate-50 p-4">
            <button
              type="button"
              autoFocus
              disabled={loading}
              onClick={onClose}
              className="
                rounded-lg border border-slate-200
                bg-white px-4 py-2.5 text-xs
                font-semibold text-slate-600
                hover:bg-slate-100 disabled:opacity-50
              "
            >
              Cancelar
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={onConfirm}
              className="
                flex items-center gap-2 rounded-lg
                bg-red-600 px-4 py-2.5
                text-xs font-semibold text-white
                hover:bg-red-700 disabled:opacity-50
              "
            >
              {loading ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <Trash2 size={16} />
              )}

              {loading ? "Eliminando..." : "Eliminar propiedad"}
            </button>
          </div>
        </>
      )}
    </dialog>
  );
}
