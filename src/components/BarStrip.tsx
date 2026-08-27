import { formatDayShort } from "@/lib/format";

export type Bar = { day: string; value: number };

/**
 * Une mesure, un axe, 30 jours. Trois mesures = trois bandes empilées
 * (petits multiples) plutôt qu'un double axe, qui serait illisible.
 * Les jours sans rien font un trait discret : un zéro ne doit pas
 * ressembler à une petite valeur.
 */
export function BarStrip({
  title,
  bars,
  format,
}: {
  title: string;
  bars: Bar[];
  format: (value: number) => string;
}) {
  const max = Math.max(...bars.map((b) => b.value), 0);
  const total = bars.reduce((sum, b) => sum + b.value, 0);

  return (
    <figure className="rounded-2xl border border-line bg-panel p-3">
      <figcaption className="mb-2 flex items-baseline justify-between gap-2">
        <span className="text-sm font-semibold">{title}</span>
        <span className="text-xs text-muted tabular-nums">
          {total > 0 ? format(total) : "—"} sur 30 j
        </span>
      </figcaption>

      <div className="flex h-24 items-end gap-[2px]" role="img" aria-label={title}>
        {bars.map((bar) => {
          const height = max > 0 ? Math.max((bar.value / max) * 100, 3) : 0;
          const empty = bar.value === 0;
          return (
            <div key={bar.day} className="group relative flex h-full flex-1 items-end">
              <div
                className={`w-full rounded-t-[4px] ${empty ? "bg-line" : "bg-[var(--color-chart)]"}`}
                style={{ height: empty ? "2px" : `${height}%` }}
              />
              <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 rounded-lg border border-line bg-panel-2 px-2 py-1 text-[11px] whitespace-nowrap text-white tabular-nums group-hover:block">
                {formatDayShort(bar.day)} · {empty ? "repos" : format(bar.value)}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-1 flex justify-between text-[10px] text-muted">
        <span>{formatDayShort(bars[0]?.day ?? "")}</span>
        <span>{formatDayShort(bars[bars.length - 1]?.day ?? "")}</span>
      </div>
    </figure>
  );
}
