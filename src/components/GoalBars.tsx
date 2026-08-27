import { formatDuration, formatKm } from "@/lib/format";
import type { Goals, PeriodTotals } from "@/lib/queries";

/**
 * Objectifs de la semaine en cours (depuis lundi). Une jauge par mesure :
 * chacune a son échelle, on ne les mélange pas sur un axe commun.
 * Les objectifs à 0 sont masqués — pas de jauge vide qui ne veut rien dire.
 */
export function GoalBars({
  goals,
  progress,
}: {
  goals: Goals;
  progress: PeriodTotals;
}) {
  // Dans une jauge, un zéro doit se lire « 0 km / 10 km » : le tiret des
  // formateurs (« pas de donnée ») ferait croire à une valeur manquante.
  const km = (v: number) => (v === 0 ? "0 km" : formatKm(v));
  const hold = (v: number) => (v === 0 ? "0min" : formatDuration(Math.round(v * 60)));

  const bars = [
    { label: "Séances", done: progress.sessions, target: goals.sessions_per_week, fmt: (v: number) => String(Math.round(v)) },
    { label: "Course", done: progress.km, target: goals.km_per_week, fmt: km },
    { label: "Répétitions", done: progress.reps, target: goals.reps_per_week, fmt: (v: number) => String(Math.round(v)) },
    { label: "Tenue", done: progress.hold_sec / 60, target: goals.hold_min_per_week, fmt: hold },
  ].filter((bar) => bar.target > 0);

  if (bars.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-line px-4 py-6 text-center text-sm text-muted">
        Aucun objectif défini. Tu peux les régler dans l&apos;onglet Réglages.
      </p>
    );
  }

  return (
    <figure className="flex flex-col gap-3 rounded-2xl border border-line bg-panel p-3">
      {bars.map((bar) => {
        const ratio = bar.done / bar.target;
        const reached = ratio >= 1;
        return (
          <div key={bar.label}>
            <div className="mb-1 flex items-baseline justify-between text-xs">
              <span className="text-slate-200">
                {bar.label}
                {reached && <span className="ml-1.5 text-accent">✓ atteint</span>}
              </span>
              <span className="text-muted tabular-nums">
                {bar.fmt(bar.done)} / {bar.fmt(bar.target)}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-panel-2">
              <div
                className="h-2 rounded-full"
                style={{
                  width: `${Math.min(100, Math.max(ratio > 0 ? 2 : 0, ratio * 100))}%`,
                  backgroundColor: "var(--color-chart)",
                }}
              />
            </div>
          </div>
        );
      })}
      <figcaption className="text-[10px] text-muted">
        Semaine en cours, depuis lundi.
      </figcaption>
    </figure>
  );
}
