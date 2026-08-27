import { signOut, updateGoals } from "@/lib/actions";
import { SubmitButton } from "@/components/SubmitButton";
import type { Goals } from "@/lib/queries";

const FIELDS: { key: keyof Goals; label: string; suffix: string; step: string }[] = [
  { key: "sessions_per_week", label: "Séances", suffix: "par semaine", step: "1" },
  { key: "km_per_week", label: "Course", suffix: "km par semaine", step: "0.5" },
  { key: "reps_per_week", label: "Répétitions", suffix: "par semaine", step: "10" },
  { key: "hold_min_per_week", label: "Tenue", suffix: "minutes par semaine", step: "1" },
];

/** Objectifs hebdomadaires, export des données et déconnexion. */
export function AppSettings({ goals, authEnabled }: { goals: Goals; authEnabled: boolean }) {
  return (
    <div className="flex flex-col gap-3">
      <form
        action={updateGoals}
        className="flex flex-col gap-3 rounded-2xl border border-line bg-panel p-3"
      >
        <p className="text-sm font-semibold">Objectifs hebdomadaires</p>
        <p className="-mt-2 text-[11px] text-muted">
          Mets 0 pour ne pas suivre un objectif : sa jauge disparaît.
        </p>

        {FIELDS.map((field) => (
          <label key={field.key} className="flex items-center gap-3 text-sm">
            <span className="flex-1">{field.label}</span>
            <input
              name={field.key}
              type="number"
              min={0}
              step={field.step}
              defaultValue={goals[field.key]}
              inputMode="decimal"
              className="w-20 rounded-lg border border-line bg-panel-2 px-2 py-1.5 text-right text-base tabular-nums"
            />
            <span className="w-32 shrink-0 text-[11px] text-muted">{field.suffix}</span>
          </label>
        ))}

        <SubmitButton
          pendingLabel="Enregistrement…"
          className="rounded-xl border border-line py-2 text-sm font-semibold active:bg-panel-2"
        >
          Enregistrer les objectifs
        </SubmitButton>
      </form>

      <div className="flex flex-col gap-2 rounded-2xl border border-line bg-panel p-3">
        <p className="text-sm font-semibold">Exporter mes données</p>
        <p className="text-[11px] text-muted">
          Tout t&apos;appartient et rien n&apos;est enfermé : le JSON contient l&apos;intégralité
          de la base, les CSV s&apos;ouvrent dans un tableur.
        </p>
        <div className="flex flex-wrap gap-2">
          <a
            href="/api/export/json"
            className="rounded-xl border border-line px-3 py-2 text-xs active:bg-panel-2"
          >
            Tout (JSON)
          </a>
          <a
            href="/api/export/seances.csv"
            className="rounded-xl border border-line px-3 py-2 text-xs active:bg-panel-2"
          >
            Séances (CSV)
          </a>
          <a
            href="/api/export/habitudes.csv"
            className="rounded-xl border border-line px-3 py-2 text-xs active:bg-panel-2"
          >
            Habitudes (CSV)
          </a>
        </div>
      </div>

      {authEnabled && (
        <form action={signOut}>
          <SubmitButton className="w-full rounded-2xl border border-line py-2.5 text-sm text-muted active:bg-panel">
            Se déconnecter
          </SubmitButton>
        </form>
      )}
    </div>
  );
}
