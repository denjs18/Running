import { createExercise, toggleExerciseArchived } from "@/lib/actions";
import { AppSettings } from "@/components/AppSettings";
import { HabitSettings } from "@/components/HabitSettings";
import { SubmitButton } from "@/components/SubmitButton";
import { getAllExercises, getAllHabits, getGoals } from "@/lib/queries";
import { configuredPassword } from "@/lib/auth";
import { CATEGORIES } from "@/lib/types";

export const dynamic = "force-dynamic";

const KINDS = [
  { id: "reps", label: "Répétitions" },
  { id: "hold", label: "Temps de tenue" },
  { id: "distance", label: "Distance" },
];

export default async function SettingsPage() {
  const [exercises, habits, goals] = await Promise.all([
    getAllExercises(),
    getAllHabits(),
    getGoals(),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Réglages</h1>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-muted">Habitudes suivies</h2>
        <HabitSettings habits={habits} />
      </section>

      <hr className="border-line" />

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-muted">Objectifs, export et accès</h2>
        <AppSettings goals={goals} authEnabled={configuredPassword() !== null} />
      </section>

      <hr className="border-line" />

      <h2 className="-mb-2 text-sm font-semibold text-muted">Exercices</h2>

      <details className="rounded-2xl border border-line bg-panel p-3">
        <summary className="cursor-pointer text-sm font-semibold">
          ＋ Ajouter un exercice
        </summary>

        <form action={createExercise} className="mt-3 flex flex-col gap-3">
          <div className="flex gap-2">
            <input
              name="emoji"
              maxLength={4}
              placeholder="💪"
              aria-label="Emoji"
              className="w-16 rounded-xl border border-line bg-panel-2 px-3 py-2 text-center text-base"
            />
            <input
              name="name"
              required
              placeholder="Nom de l'exercice"
              aria-label="Nom"
              className="flex-1 rounded-xl border border-line bg-panel-2 px-3 py-2 text-base"
            />
          </div>

          <div className="flex gap-2">
            <label className="flex flex-1 flex-col gap-1 text-xs text-muted">
              Catégorie
              <select
                name="category"
                className="rounded-xl border border-line bg-panel-2 px-3 py-2 text-base text-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-1 flex-col gap-1 text-xs text-muted">
              Mesure
              <select
                name="kind"
                className="rounded-xl border border-line bg-panel-2 px-3 py-2 text-base text-white"
              >
                {KINDS.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="supports_weight"
              className="size-4 accent-[var(--color-chart)]"
            />
            Peut se faire avec du lest (kg)
          </label>

          <SubmitButton
            pendingLabel="Ajout…"
            className="rounded-xl bg-accent py-2.5 text-sm font-semibold text-ink active:brightness-90"
          >
            Ajouter
          </SubmitButton>
        </form>
      </details>

      {CATEGORIES.map((category) => {
        const list = exercises.filter((e) => e.category === category.id);
        if (list.length === 0) return null;
        return (
          <section key={category.id}>
            <h2 className="mb-2 text-sm font-semibold text-muted">{category.label}</h2>
            <ul className="flex flex-col gap-1.5">
              {list.map((exercise) => (
                <li
                  key={exercise.id}
                  className={`flex items-center gap-3 rounded-xl border border-line bg-panel px-3 py-2.5 ${
                    exercise.is_archived ? "opacity-50" : ""
                  }`}
                >
                  <span>{exercise.emoji ?? "•"}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{exercise.name}</p>
                    <p className="text-xs text-muted">
                      {KINDS.find((k) => k.id === exercise.kind)?.label}
                      {exercise.supports_weight && " · lest possible"}
                    </p>
                  </div>
                  <form action={toggleExerciseArchived}>
                    <input type="hidden" name="exercise_id" value={exercise.id} />
                    <SubmitButton className="rounded-lg px-2.5 py-1 text-xs text-muted active:bg-panel-2">
                      {exercise.is_archived ? "Réactiver" : "Masquer"}
                    </SubmitButton>
                  </form>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
