"use client";

import {
  CircleCheck,
  Clock3,
  House,
  KeyRound,
  ChevronDown,
} from "lucide-react";

import type { PropertyStatus as Status } from "@/types/property";

const statusConfig = {
  disponible: {
    label: "Disponible",
    icon: CircleCheck,
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },

  reservada: {
    label: "Reservada",
    icon: Clock3,
    className: "bg-amber-50 text-amber-700 border-amber-200",
  },

  vendida: {
    label: "Vendida",
    icon: House,
    className: "bg-blue-50 text-blue-700 border-blue-200",
  },

  alquilada: {
    label: "Alquilada",
    icon: KeyRound,
    className: "bg-violet-50 text-violet-700 border-violet-200",
  },
};

type Props = {
  status: Status;
  editable?: boolean;
  disabled?: boolean;
  onChange?: (status: Status) => void;
};

export default function PropertyStatus({
  status,
  editable = false,
  disabled = false,
  onChange,
}: Props) {
  const config = statusConfig[status];

  const Icon = config.icon;

  if (!editable) {
    return (
      <span
        className={`
          inline-flex items-center gap-1.5
          whitespace-nowrap rounded-full border
          px-2.5 py-1 text-[11px] font-medium
          ${config.className}
        `}
      >
        <Icon size={13} />

        {config.label}
      </span>
    );
  }

  return (
    <div
      className={`
        relative inline-flex items-center
        rounded-lg border
        ${config.className}
      `}
    >
      <Icon size={13} className="pointer-events-none absolute left-2" />

      <select
        value={status}
        disabled={disabled}
        aria-label="Estado de la propiedad"
        onChange={(event) => onChange?.(event.target.value as Status)}
        className="
          w-[118px] cursor-pointer appearance-none
          rounded-lg bg-transparent
          py-1.5 pl-7 pr-6
          text-[11px] font-medium outline-none
          disabled:cursor-not-allowed disabled:opacity-50
        "
      >
        {Object.entries(statusConfig).map(([value, item]) => (
          <option key={value} value={value} className="bg-white text-slate-800">
            {item.label}
          </option>
        ))}
      </select>

      <ChevronDown size={12} className="pointer-events-none absolute right-2" />
    </div>
  );
}
