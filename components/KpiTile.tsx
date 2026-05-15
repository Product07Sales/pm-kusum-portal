import { cn } from "@/lib/utils";

export function KpiTile({
  label,
  value,
  accent = "bank",
  href,
  hint
}: {
  label: string;
  value: number | string;
  accent?: "bank" | "upagri" | "gold" | "amber" | "green" | "red" | "blue" | "indigo" | "slate";
  href?: string;
  hint?: string;
}) {
  const strip = {
    bank: "bg-bank",
    upagri: "bg-upagri",
    gold: "bg-bank-gold",
    amber: "bg-amber-500",
    green: "bg-emerald-600",
    red: "bg-red-600",
    blue: "bg-sky-600",
    indigo: "bg-indigo-600",
    slate: "bg-slate-600"
  }[accent];

  const inner = (
    <div className="card overflow-hidden h-full">
      <div className={cn("h-2", strip)} />
      <div className="p-4">
        <div className="text-xs uppercase tracking-wide text-ink-muted font-semibold">{label}</div>
        <div className="mt-2 text-3xl font-bold text-ink tabular">
          {typeof value === "number" ? value.toLocaleString("en-IN") : value}
        </div>
        {hint && <div className="mt-1 text-xs text-ink-subtle">{hint}</div>}
      </div>
    </div>
  );

  if (href) {
    return <a href={href} className="block hover:-translate-y-0.5 transition-transform">{inner}</a>;
  }
  return inner;
}
