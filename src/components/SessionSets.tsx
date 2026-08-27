import { deleteSet, repeatSet } from "@/lib/actions";
import { SubmitButton } from "@/components/SubmitButton";
import { describeSet } from "@/lib/format";
import type { SetWithExercise } from "@/lib/types";

/** Séries de la séance, regroupées par exercice dans l'ordre où il a été abordé. */
export function SessionSets({ sets }: { sets: SetWithExercise[] }) {
  if (sets.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
        Aucune série pour l&apos;instant. Choisis un exercice ci-dessus.
      </p>
    );
  }

  const groups = new Map<number, SetWithExercise[]>();
  for (const set of sets) {
    const bucket = groups.get(set.exercise_id);
    if (bucket) bucket.push(set);
    else groups.set(set.exercise_id, [set]);
  }

  return (
    <div className="flex flex-col gap-3">
      {[...groups.values()].map((group) => {
        const head = group[0];
        return (
          <div key={head.exercise_id} className="rounded-2xl border border-line bg-panel p-3">
            <div className="mb-2 flex items-baseline justify-between gap-2">
              <h3 className="font-semibold">
                <span className="mr-1.5">{head.emoji ?? "•"}</span>
                {head.name}
              </h3>
              <span className="shrink-0 text-xs text-muted">
                {group.length} série{group.length > 1 ? "s" : ""}
              </span>
            </div>

            <ul className="flex flex-col gap-1.5">
              {group.map((set, index) => (
                <li
                  key={set.id}
                  className="flex items-center gap-2 rounded-xl bg-panel-2 px-3 py-2"
                >
                  <span className="w-5 shrink-0 text-xs text-muted tabular-nums">
                    {index + 1}
                  </span>
                  <span className="flex-1 font-medium tabular-nums">{describeSet(set)}</span>

                  <form action={repeatSet}>
                    <input type="hidden" name="set_id" value={set.id} />
                    <SubmitButton
                      title="Refaire la même série"
                      className="rounded-lg px-2.5 py-1 text-xs text-accent active:bg-line"
                    >
                      ↻ idem
                    </SubmitButton>
                  </form>

                  <form action={deleteSet}>
                    <input type="hidden" name="set_id" value={set.id} />
                    <SubmitButton
                      title="Supprimer cette série"
                      className="rounded-lg px-2 py-1 text-xs text-muted active:bg-line"
                    >
                      ✕
                    </SubmitButton>
                  </form>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
