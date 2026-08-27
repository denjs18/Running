import { formatDayShort } from "@/lib/format";
import type { HabitStats } from "@/lib/types";

/**
 * 30 jours d'une habitude. Le statut ne repose jamais sur la seule couleur :
 * tenu = pastille pleine, raté = pastille creuse cerclée, non renseigné =
 * point discret. Lisible en daltonisme comme en impression noir et blanc.
 */
export function HabitGrid({
  habit,
  weekWins = 0,
}: {
  habit: HabitStats;
  weekWins?: number;
}) {
  const rate =
    habit.logged_30 > 0 ? Math.round((habit.wins_30 / habit.logged_30) * 100) : null;

  return (
    <figure className="rounded-2xl border border-line bg-panel p-3">
      <figcaption className="mb-2 flex items-baseline justify-between gap-2">
        <span className="min-w-0 truncate text-sm font-semibold">
          <span className="mr-1.5">{habit.emoji ?? "•"}</span>
          {habit.name}
        </span>
        <span className="shrink-0 text-xs text-muted tabular-nums">
          {habit.target_per_week > 0
            ? `${weekWins}/${habit.target_per_week} cette semaine`
            : rate === null
              ? "non renseigné"
              : `${rate}% · ${habit.wins_30}/${habit.logged_30}`}
        </span>
      </figcaption>

      <div
        className="grid gap-[3px]"
        style={{ gridTemplateColumns: "repeat(30, minmax(0, 1fr))" }}
      >
        {habit.history.map((entry) => {
          const label = `${formatDayShort(entry.day)} — ${
            entry.status === "win" ? "tenu" : entry.status === "miss" ? "raté" : "non renseigné"
          }`;
          if (entry.status === "win") {
            return (
              <span
                key={entry.day}
                title={label}
                className="aspect-square w-full rounded-[2px]"
                style={{ backgroundColor: "var(--color-win)" }}
              />
            );
          }
          if (entry.status === "miss") {
            return (
              <span
                key={entry.day}
                title={label}
                className="aspect-square w-full rounded-[2px] border-2"
                style={{ borderColor: "var(--color-miss)" }}
              />
            );
          }
          return (
            <span
              key={entry.day}
              title={label}
              className="flex aspect-square w-full items-center justify-center"
            >
              <span className="size-1 rounded-full bg-line" />
            </span>
          );
        })}
      </div>

      {habit.streak > 0 && (
        <p className="mt-2 text-right text-[10px] text-accent">
          🔥 {habit.streak} jour{habit.streak > 1 ? "s" : ""} d&apos;affilée
        </p>
      )}
    </figure>
  );
}

/** Légende commune aux grilles : le statut ne se lit jamais à la couleur seule. */
export function HabitGridLegend() {
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 px-1 text-[10px] text-muted">
      <span className="flex items-center gap-1">
        <span className="size-2 rounded-[2px]" style={{ backgroundColor: "var(--color-win)" }} />
        tenu
      </span>
      <span className="flex items-center gap-1">
        <span
          className="size-2 rounded-[2px] border-2"
          style={{ borderColor: "var(--color-miss)" }}
        />
        raté
      </span>
      <span className="flex items-center gap-1">
        <span className="size-1 rounded-full bg-line" />
        non renseigné
      </span>
    </p>
  );
}
