import {
  createHabit,
  deleteHabit,
  toggleHabitArchived,
  updateHabitFromSettings,
} from "@/lib/actions";
import { SubmitButton } from "@/components/SubmitButton";
import type { Habit } from "@/lib/types";

/**
 * Gestion des habitudes. Le renommage est en ligne : les habitudes
 * « Projet 1/2/3 » livrées par défaut sont faites pour porter de vrais noms.
 */
export function HabitSettings({ habits }: { habits: Habit[] }) {
  return (
    <div className="flex flex-col gap-3">
      <details className="rounded-2xl border border-line bg-panel p-3">
        <summary className="cursor-pointer text-sm font-semibold">
          ＋ Ajouter une habitude
        </summary>

        <form action={createHabit} className="mt-3 flex flex-col gap-3">
          <div className="flex gap-2">
            <input
              name="emoji"
              maxLength={4}
              placeholder="🎯"
              aria-label="Emoji"
              className="w-16 rounded-xl border border-line bg-panel-2 px-3 py-2 text-center text-base"
            />
            <input
              name="name"
              required
              placeholder="Nom de l'habitude"
              aria-label="Nom"
              className="flex-1 rounded-xl border border-line bg-panel-2 px-3 py-2 text-base"
            />
          </div>

          <div className="flex gap-2">
            <label className="flex flex-1 flex-col gap-1 text-xs text-muted">
              Groupe
              <input
                name="group_name"
                placeholder="Santé, Foi, Projets…"
                className="rounded-xl border border-line bg-panel-2 px-3 py-2 text-base text-white"
              />
            </label>

            <label className="flex flex-1 flex-col gap-1 text-xs text-muted">
              Type
              <select
                name="kind"
                className="rounded-xl border border-line bg-panel-2 px-3 py-2 text-base text-white"
              >
                <option value="good">À faire</option>
                <option value="avoid">À éviter</option>
              </select>
            </label>
          </div>

          <SubmitButton
            pendingLabel="Ajout…"
            className="rounded-xl bg-accent py-2.5 text-sm font-semibold text-ink active:brightness-90"
          >
            Ajouter
          </SubmitButton>
        </form>
      </details>

      <ul className="flex flex-col gap-1.5">
        {habits.map((habit) => (
          <li
            key={habit.id}
            className={`rounded-xl border border-line bg-panel p-2.5 ${
              habit.is_archived ? "opacity-50" : ""
            }`}
          >
            <form action={updateHabitFromSettings} className="flex flex-col gap-2">
              <input type="hidden" name="habit_id" value={habit.id} />

              <div className="flex gap-2">
                <input
                  name="emoji"
                  maxLength={4}
                  defaultValue={habit.emoji ?? ""}
                  aria-label={`Emoji de ${habit.name}`}
                  className="w-14 rounded-lg border border-line bg-panel-2 px-2 py-1.5 text-center text-base"
                />
                <input
                  name="name"
                  defaultValue={habit.name}
                  aria-label={`Nom de ${habit.name}`}
                  className="min-w-0 flex-1 rounded-lg border border-line bg-panel-2 px-2 py-1.5 text-base"
                />
                <input
                  name="group_name"
                  defaultValue={habit.group_name ?? ""}
                  placeholder="Groupe"
                  aria-label={`Groupe de ${habit.name}`}
                  className="w-24 rounded-lg border border-line bg-panel-2 px-2 py-1.5 text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className="text-[11px] text-muted">
                  {habit.kind === "avoid" ? "à éviter" : "à faire"}
                </span>

                <label className="flex items-center gap-1.5 text-[11px] text-muted">
                  objectif
                  <input
                    name="target_per_week"
                    type="number"
                    min={0}
                    max={7}
                    defaultValue={habit.target_per_week}
                    aria-label={`Objectif hebdomadaire pour ${habit.name}`}
                    className="w-12 rounded-lg border border-line bg-panel-2 px-1.5 py-1 text-right text-sm tabular-nums"
                  />
                  /sem.
                </label>

                <label className="flex items-center gap-1.5 text-[11px] text-muted">
                  <input
                    type="checkbox"
                    name="auto_from_session"
                    defaultChecked={habit.auto_from_session}
                    className="size-3.5 accent-[var(--color-chart)]"
                  />
                  cocher via les séances
                </label>

                <span className="flex-1" />
                <SubmitButton
                  pendingLabel="…"
                  className="rounded-lg border border-line px-3 py-1 text-xs active:bg-panel-2"
                >
                  Enregistrer
                </SubmitButton>
              </div>
            </form>

            <div className="mt-1.5 flex items-center gap-2 border-t border-line pt-1.5">
              <form action={toggleHabitArchived} className="flex-1">
                <input type="hidden" name="habit_id" value={habit.id} />
                <SubmitButton className="rounded-lg px-2 py-1 text-xs text-muted active:bg-panel-2">
                  {habit.is_archived ? "Réactiver" : "Masquer"}
                </SubmitButton>
              </form>

              {/* La suppression efface aussi les jours enregistrés : on la
                  réserve aux habitudes déjà masquées, pour qu'elle demande
                  toujours deux gestes délibérés. */}
              {habit.is_archived ? (
                <form action={deleteHabit}>
                  <input type="hidden" name="habit_id" value={habit.id} />
                  <SubmitButton
                    title="Supprime définitivement l'habitude et tous ses jours enregistrés"
                    className="rounded-lg px-2 py-1 text-xs text-red-400 active:bg-panel-2"
                  >
                    Supprimer définitivement
                  </SubmitButton>
                </form>
              ) : (
                <span className="text-[10px] text-muted">
                  masquer d&apos;abord pour pouvoir supprimer
                </span>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
