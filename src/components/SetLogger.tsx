"use client";

import { useMemo, useState } from "react";
import { addSet } from "@/lib/actions";
import { Stepper } from "@/components/Stepper";
import { SubmitButton } from "@/components/SubmitButton";
import { CATEGORIES, type Exercise } from "@/lib/types";

export type LastValues = Record<
  number,
  {
    reps: number | null;
    weight_kg: number | null;
    duration_sec: number | null;
    distance_km: number | null;
  }
>;

/**
 * Le cœur de l'app : choisir un exercice, ajuster, envoyer.
 * Les valeurs proposées sont celles de la dernière fois — enchaîner les
 * séries se résume alors à taper « Ajouter ».
 */
export function SetLogger({
  sessionId,
  exercises,
  frequentIds,
  lastValues,
}: {
  sessionId: number;
  exercises: Exercise[];
  frequentIds: number[];
  lastValues: LastValues;
}) {
  const [category, setCategory] = useState<string>("favoris");
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const visible = useMemo(() => {
    if (category === "favoris") {
      const favorites = frequentIds
        .map((id) => exercises.find((e) => e.id === id))
        .filter((e): e is Exercise => Boolean(e));
      // Au tout début l'historique est vide : on montre quand même de quoi démarrer.
      return favorites.length > 0 ? favorites : exercises.slice(0, 8);
    }
    return exercises.filter((e) => e.category === category);
  }, [category, exercises, frequentIds]);

  const selected = exercises.find((e) => e.id === selectedId) ?? null;
  const last = selected ? lastValues[selected.id] : undefined;

  return (
    <section className="rounded-2xl border border-line bg-panel p-3">
      <div className="no-scrollbar -mx-1 mb-3 flex gap-1.5 overflow-x-auto px-1">
        {[{ id: "favoris", label: "★ Habituels" }, ...CATEGORIES].map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.id)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
              category === cat.id
                ? "bg-accent text-ink"
                : "bg-panel-2 text-muted active:bg-line"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {visible.map((exercise) => (
          <button
            key={exercise.id}
            type="button"
            onClick={() =>
              setSelectedId((current) => (current === exercise.id ? null : exercise.id))
            }
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-sm transition-colors ${
              selectedId === exercise.id
                ? "border-accent bg-accent-soft text-white"
                : "border-line bg-panel-2 text-slate-200 active:bg-line"
            }`}
          >
            <span>{exercise.emoji ?? "•"}</span>
            {exercise.name}
          </button>
        ))}
        {visible.length === 0 && (
          <p className="px-1 py-3 text-sm text-muted">
            Aucun exercice dans cette catégorie — ajoute-le depuis l&apos;onglet Exos.
          </p>
        )}
      </div>

      {selected && (
        <form
          key={selected.id}
          action={addSet}
          className="mt-4 border-t border-line pt-4"
        >
          <input type="hidden" name="session_id" value={sessionId} />
          <input type="hidden" name="exercise_id" value={selected.id} />

          <div className="flex gap-2">
            {selected.kind === "reps" && (
              <>
                <Stepper
                  name="reps"
                  label="Répétitions"
                  initial={last?.reps ?? 10}
                  min={1}
                  max={500}
                />
                {selected.supports_weight && (
                  <Stepper
                    name="weight_kg"
                    label="Lest"
                    suffix="kg"
                    initial={last?.weight_kg ?? 0}
                    step={2.5}
                    max={200}
                    decimals={1}
                  />
                )}
              </>
            )}

            {selected.kind === "hold" && (
              <Stepper
                name="duration_sec"
                label="Tenue"
                suffix="s"
                initial={last?.duration_sec ?? 30}
                step={5}
                min={1}
                max={3600}
              />
            )}

            {selected.kind === "distance" && (
              <>
                <Stepper
                  name="distance_km"
                  label="Distance"
                  suffix="km"
                  initial={last?.distance_km ?? 5}
                  step={0.5}
                  min={0.1}
                  max={200}
                  decimals={2}
                />
                <Stepper
                  name="duration_min"
                  label="Durée"
                  suffix="min"
                  initial={last?.duration_sec ? Math.round(last.duration_sec / 60) : 30}
                  step={1}
                  min={0}
                  max={600}
                />
              </>
            )}
          </div>

          <SubmitButton
            pendingLabel="Enregistrement…"
            className="mt-3 w-full rounded-xl bg-accent py-3 text-base font-semibold text-ink active:brightness-90"
          >
            Ajouter la série
          </SubmitButton>
        </form>
      )}
    </section>
  );
}
