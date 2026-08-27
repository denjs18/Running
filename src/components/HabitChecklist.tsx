import { setHabitStatus } from "@/lib/actions";
import { SubmitButton } from "@/components/SubmitButton";
import type { HabitToday } from "@/lib/types";

/**
 * La journée en une colonne : chaque habitude a deux boutons explicites.
 * Retaper sur le bouton déjà actif remet la ligne à « non renseigné » — un
 * jour oublié doit rester distinct d'un jour raté.
 */
export function HabitChecklist({
  habits,
  day,
  streaks,
}: {
  habits: HabitToday[];
  day: string;
  streaks?: Record<number, number>;
}) {
  if (habits.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-line px-4 py-6 text-center text-sm text-muted">
        Aucune habitude suivie. Ajoute-les depuis l&apos;onglet Réglages.
      </p>
    );
  }

  const groups = new Map<string, HabitToday[]>();
  for (const habit of habits) {
    const key = habit.group_name ?? "Autres";
    const bucket = groups.get(key);
    if (bucket) bucket.push(habit);
    else groups.set(key, [habit]);
  }

  return (
    <div className="flex flex-col gap-4">
      {[...groups.entries()].map(([group, list]) => (
        <div key={group}>
          <h3 className="mb-1.5 text-[11px] font-semibold tracking-wide text-muted uppercase">
            {group}
          </h3>
          <ul className="flex flex-col gap-1.5">
            {list.map((habit) => {
              const streak = streaks?.[habit.id] ?? 0;
              const avoid = habit.kind === "avoid";
              return (
                <li
                  key={habit.id}
                  className="flex items-center gap-3 rounded-xl border border-line bg-panel px-3 py-2.5"
                >
                  <span className="shrink-0">{habit.emoji ?? "•"}</span>

                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">
                      {habit.name}
                      {avoid && (
                        <span className="ml-1.5 text-[10px] text-muted">à éviter</span>
                      )}
                    </p>
                    {streak > 0 && (
                      <p className="text-xs text-muted">
                        🔥 {streak} jour{streak > 1 ? "s" : ""}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 gap-1.5">
                    <StatusButton
                      habitId={habit.id}
                      day={day}
                      target="win"
                      active={habit.status === "win"}
                      label={avoid ? "Tenu" : "Fait"}
                      glyph="✓"
                    />
                    <StatusButton
                      habitId={habit.id}
                      day={day}
                      target="miss"
                      active={habit.status === "miss"}
                      label={avoid ? "Craqué" : "Pas fait"}
                      glyph="✕"
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

function StatusButton({
  habitId,
  day,
  target,
  active,
  label,
  glyph,
}: {
  habitId: number;
  day: string;
  target: "win" | "miss";
  active: boolean;
  label: string;
  glyph: string;
}) {
  const tone = target === "win" ? "var(--color-win)" : "var(--color-miss)";
  return (
    <form action={setHabitStatus}>
      <input type="hidden" name="habit_id" value={habitId} />
      <input type="hidden" name="day" value={day} />
      {/* Retaper sur le bouton actif efface la saisie du jour. */}
      <input type="hidden" name="status" value={active ? "clear" : target} />
      <SubmitButton
        title={active ? `${label} — retaper pour effacer` : label}
        style={{
          borderColor: active ? tone : "var(--color-line)",
          backgroundColor: active ? tone : "transparent",
          color: active ? "var(--color-ink)" : tone,
        }}
        className="flex h-10 w-12 items-center justify-center rounded-xl border text-base font-bold"
      >
        {glyph}
      </SubmitButton>
    </form>
  );
}
