"use client";

import { useState, type FormEvent } from "react";

import {
  X,
  Save,
  LoaderCircle,
  ClipboardPlus,
  AlertCircle,
} from "lucide-react";

import { toast } from "sonner";

import { createValuation } from "@/services/valuationService";

import { createValuationSchema } from "@/validations/valuation";

import type { Valuation, ValuationData } from "@/types/valuation";

import ValuationFields from "./ValuationFields";

import {
  INITIAL_VALUATION_DATA,
  labelClass,
  textareaClass,
} from "./valuationUtils";

type Props = {
  onClose: () => void;

  onSuccess: (valuation: Valuation) => void;
};

export default function ValuationForm({ onClose, onSuccess }: Props) {
  const [data, setData] = useState<ValuationData>(() =>
    structuredClone(INITIAL_VALUATION_DATA),
  );

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  /* ========================================= */
  /* ACTUALIZAR CAMPOS                         */
  /* ========================================= */

  function handleChange(values: Partial<ValuationData>) {
    setData((previous) => ({
      ...previous,
      ...values,
    }));

    setError("");
  }

  /* ========================================= */
  /* GUARDAR TASACIÓN                          */
  /* ========================================= */

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (saving) return;

    const validation = createValuationSchema.safeParse({
      ...data,

      email: data.email.trim(),

      status: "pendiente",

      isRead: true,
    });

    if (!validation.success) {
      const message =
        validation.error.issues[0]?.message || "Revisá los datos ingresados";

      setError(message);

      toast.error(message);

      return;
    }

    try {
      setSaving(true);

      setError("");

      const valuation = await createValuation(validation.data);

      toast.success("Tasación registrada correctamente");

      onSuccess(valuation);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "No se pudo registrar la tasación";

      setError(message);

      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  /* ========================================= */
  /* RENDERIZADO                               */
  /* ========================================= */

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-sm sm:p-6">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="valuation-form-title"
        className="flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        {/* ENCABEZADO */}

        <header className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <ClipboardPlus size={23} />
            </div>

            <div>
              <h2
                id="valuation-form-title"
                className="text-lg font-bold text-slate-900"
              >
                Nueva tasación
              </h2>

              <p className="text-xs text-slate-500">
                Registrá una solicitud de valoración.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={saving}
            aria-label="Cerrar"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={22} />
          </button>
        </header>

        {/* FORMULARIO */}

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
            <fieldset disabled={saving} className="space-y-6">
              <ValuationFields data={data} onChange={handleChange} />

              <label className="block">
                <span className={labelClass}>Observaciones internas</span>

                <textarea
                  maxLength={10000}
                  value={data.internalNotes}
                  onChange={(event) =>
                    handleChange({
                      internalNotes: event.target.value,
                    })
                  }
                  placeholder="Información para uso administrativo..."
                  className={textareaClass}
                />
              </label>
            </fieldset>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700"
              >
                <AlertCircle size={17} className="shrink-0" />

                {error}
              </div>
            )}
          </div>

          {/* ACCIONES */}

          <footer className="flex justify-end gap-3 border-t border-slate-200 bg-white px-5 py-4">
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <Save size={16} />
              )}

              {saving ? "Guardando..." : "Registrar tasación"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}
