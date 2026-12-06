"use client";

import { Plus, Trash2, ArrowUp, ArrowDown, Eye, EyeOff } from "lucide-react";

import {
  INSTITUTIONAL_ICONS,
  type InstitutionalItem,
  type InstitutionalIcon,
} from "@/types/institutional";

import {
  INSTITUTIONAL_ICON_MAP,
  INSTITUTIONAL_ICON_LABELS,
} from "./institutionalUtils";

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

type Props = {
  items: InstitutionalItem[];

  onChange: (items: InstitutionalItem[]) => void;

  type: "values" | "services";

  disabled?: boolean;
};

/* ========================================= */
/* ESTILOS                                   */
/* ========================================= */

const inputClass = `
  w-full rounded-xl border border-slate-200
  bg-white px-4 py-2.5 text-sm text-slate-800
  outline-none transition-all
  focus:border-blue-500 focus:ring-2
  focus:ring-blue-500/10
  disabled:bg-slate-100
`;

const labelClass = "mb-2 block text-sm font-medium text-slate-700";

/* ========================================= */
/* COMPONENTE                                */
/* ========================================= */

export default function InstitutionalItemsEditor({
  items,
  onChange,
  type,
  disabled = false,
}: Props) {
  const isValues = type === "values";

  const singular = isValues ? "valor" : "servicio";

  /* ========================================= */
  /* AGREGAR                                   */
  /* ========================================= */

  function addItem() {
    if (items.length >= 12) {
      return;
    }

    onChange([
      ...items,
      {
        id: crypto.randomUUID(),

        title: "",

        description: "",

        icon: isValues ? "heart" : "house",

        active: true,
      },
    ]);
  }

  /* ========================================= */
  /* ACTUALIZAR                                */
  /* ========================================= */

  function updateItem(id: string, values: Partial<InstitutionalItem>) {
    onChange(
      items.map((item) => (item.id === id ? { ...item, ...values } : item)),
    );
  }

  /* ========================================= */
  /* ELIMINAR                                  */
  /* ========================================= */

  function removeItem(id: string) {
    onChange(items.filter((item) => item.id !== id));
  }

  /* ========================================= */
  /* REORDENAR                                 */
  /* ========================================= */

  function moveItem(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;

    if (targetIndex < 0 || targetIndex >= items.length) {
      return;
    }

    const updated = [...items];

    [updated[index], updated[targetIndex]] = [
      updated[targetIndex],
      updated[index],
    ];

    onChange(updated);
  }

  /* ========================================= */
  /* RENDER                                    */
  /* ========================================= */

  return (
    <div className="space-y-5">
      {/* ENCABEZADO */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">
            {isValues ? "Valores institucionales" : "Servicios ofrecidos"}
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            {items.length} de 12 elementos
          </p>
        </div>

        <button
          type="button"
          disabled={disabled || items.length >= 12}
          onClick={addItem}
          className="
            inline-flex items-center gap-2
            rounded-xl bg-blue-600 px-4 py-2.5
            text-sm font-semibold text-white
            hover:bg-blue-700
            disabled:cursor-not-allowed
            disabled:opacity-50
          "
        >
          <Plus className="h-4 w-4" />
          Agregar {singular}
        </button>
      </div>

      {/* ESTADO VACÍO */}

      {items.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center">
          <p className="font-medium text-slate-700">
            Todavía no hay elementos cargados.
          </p>

          <p className="mt-2 text-sm text-slate-500">
            Utilizá el botón Agregar para comenzar.
          </p>
        </div>
      )}

      {/* ELEMENTOS */}

      {items.map((item, index) => {
        const Icon = INSTITUTIONAL_ICON_MAP[item.icon];

        return (
          <div
            key={item.id}
            className={`
              rounded-2xl border bg-white p-5
              ${
                item.active
                  ? "border-slate-200"
                  : "border-slate-200 bg-slate-50"
              }
            `}
          >
            {/* CABECERA */}

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Icon className="h-5 w-5" />
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {item.title ||
                      `${isValues ? "Valor" : "Servicio"} ${index + 1}`}
                  </p>

                  <span
                    className={`text-xs ${
                      item.active ? "text-emerald-600" : "text-slate-500"
                    }`}
                  >
                    {item.active ? "Visible" : "Oculto"}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  title="Mover hacia arriba"
                  aria-label="Mover hacia arriba"
                  disabled={disabled || index === 0}
                  onClick={() => moveItem(index, -1)}
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  title="Mover hacia abajo"
                  aria-label="Mover hacia abajo"
                  disabled={disabled || index === items.length - 1}
                  onClick={() => moveItem(index, 1)}
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  disabled={disabled}
                  title={item.active ? "Ocultar elemento" : "Mostrar elemento"}
                  aria-label={
                    item.active ? "Ocultar elemento" : "Mostrar elemento"
                  }
                  onClick={() =>
                    updateItem(item.id, {
                      active: !item.active,
                    })
                  }
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                >
                  {item.active ? (
                    <Eye className="h-4 w-4" />
                  ) : (
                    <EyeOff className="h-4 w-4" />
                  )}
                </button>

                <button
                  type="button"
                  disabled={disabled}
                  title="Eliminar elemento"
                  aria-label="Eliminar elemento"
                  onClick={() => removeItem(item.id)}
                  className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* CAMPOS */}

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className={labelClass}>Título</label>

                <input
                  value={item.title}
                  disabled={disabled}
                  maxLength={120}
                  placeholder={`Nombre del ${singular}`}
                  onChange={(event) =>
                    updateItem(item.id, {
                      title: event.target.value,
                    })
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Icono</label>

                <select
                  value={item.icon}
                  disabled={disabled}
                  onChange={(event) =>
                    updateItem(item.id, {
                      icon: event.target.value as InstitutionalIcon,
                    })
                  }
                  className={inputClass}
                >
                  {INSTITUTIONAL_ICONS.map((icon) => (
                    <option key={icon} value={icon}>
                      {INSTITUTIONAL_ICON_LABELS[icon]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className={labelClass}>Descripción</label>

                <textarea
                  rows={3}
                  value={item.description}
                  disabled={disabled}
                  maxLength={2000}
                  placeholder={`Descripción del ${singular}`}
                  onChange={(event) =>
                    updateItem(item.id, {
                      description: event.target.value,
                    })
                  }
                  className={`${inputClass} resize-y`}
                />

                <p className="mt-1 text-right text-xs text-slate-400">
                  {item.description.length}/2000
                </p>
              </div>
            </div>

            {/* VISTA PREVIA */}

            <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-4">
              <p className="mb-3 text-xs font-medium uppercase tracking-wider text-slate-400">
                Vista previa
              </p>

              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-blue-600 shadow-sm">
                  <Icon className="h-5 w-5" />
                </div>

                <div className="min-w-0">
                  <h4 className="break-words font-semibold text-slate-900">
                    {item.title || "Título del elemento"}
                  </h4>

                  <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-500">
                    {item.description || "La descripción aparecerá aquí."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
