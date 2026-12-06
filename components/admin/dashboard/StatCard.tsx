import type { LucideIcon } from "lucide-react";

type CardColor = "blue" | "green" | "amber" | "purple" | "slate" | "red";

const colors: Record<CardColor, string> = {
  blue: "bg-blue-50 text-blue-600",
  green: "bg-emerald-50 text-emerald-600",
  amber: "bg-amber-50 text-amber-600",
  purple: "bg-violet-50 text-violet-600",
  slate: "bg-slate-100 text-slate-600",
  red: "bg-red-50 text-red-600",
};

type Props = {
  title: string;
  value: number;
  description: string;
  icon: LucideIcon;
  color?: CardColor;
};

export default function StatCard({
  title,
  value,
  description,
  icon: Icon,
  color = "blue",
}: Props) {
  return (
    <article
      className="
        min-w-0 rounded-xl border border-slate-200
        bg-white p-4 shadow-sm
        transition-shadow hover:shadow-md xl:p-5
      "
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500 sm:text-sm">
            {title}
          </p>

          <h3 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 xl:text-3xl">
            {value.toLocaleString("es-AR")}
          </h3>
        </div>

        <div
          className={`
            flex h-11 w-11 shrink-0 items-center
            justify-center rounded-xl
            ${colors[color]}
          `}
        >
          <Icon size={21} strokeWidth={1.8} />
        </div>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-slate-500">
        {description}
      </p>
    </article>
  );
}
