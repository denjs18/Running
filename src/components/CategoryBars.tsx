import { CATEGORIES } from "@/lib/types";

/**
 * Répartition par catégorie : barres classées, une seule teinte.
 * La barre mesure des *séries*, pas des répétitions — un équilibre tenu ou
 * une course n'ont pas de reps, et les compter en reps les ferait disparaître.
 */
export function CategoryBars({
  rows,
}: {
  rows: { category: string; reps: number; sets: number }[];
}) {
  const max = Math.max(...rows.map((r) => r.sets), 0);
  if (rows.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-line px-4 py-6 text-center text-sm text-muted">
        Pas encore de volume sur 30 jours.
      </p>
    );
  }

  return (
    <figure className="flex flex-col gap-2 rounded-2xl border border-line bg-panel p-3">
      {rows.map((row) => {
        const label = CATEGORIES.find((c) => c.id === row.category)?.label ?? row.category;
        const width = max > 0 ? Math.max((row.sets / max) * 100, 2) : 0;
        return (
          <div key={row.category}>
            <div className="mb-1 flex items-baseline justify-between text-xs">
              <span className="text-slate-200">{label}</span>
              <span className="text-muted tabular-nums">
                {row.sets} série{row.sets > 1 ? "s" : ""}
                {row.reps > 0 ? ` · ${row.reps} reps` : ""}
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-panel-2">
              <div
                className="h-2 rounded-full bg-[var(--color-chart)]"
                style={{ width: `${width}%` }}
              />
            </div>
          </div>
        );
      })}
    </figure>
  );
}
