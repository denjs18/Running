/** Formatage court d'une durée : 45s, 1min12, 12min. */
export function formatDuration(seconds: number | null | undefined): string {
  if (!seconds) return "—";
  if (seconds < 60) return `${seconds}s`;
  const min = Math.floor(seconds / 60);
  const sec = seconds % 60;
  return sec === 0 ? `${min}min` : `${min}min${String(sec).padStart(2, "0")}`;
}

export function formatKm(km: number | null | undefined): string {
  if (!km) return "—";
  return `${km.toFixed(km % 1 === 0 ? 0 : 2).replace(".", ",")} km`;
}

export function formatWeight(kg: number | null | undefined): string | null {
  if (!kg) return null;
  const rounded = Number(kg);
  return `+${rounded % 1 === 0 ? rounded : rounded.toFixed(1).replace(".", ",")} kg`;
}

const DATE_FMT = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long",
});

const SHORT_FMT = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" });

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

/** "Aujourd'hui", "Hier", puis la date écrite en clair. */
export function formatDay(iso: string): string {
  const today = todayISO();
  if (iso === today) return "Aujourd'hui";

  const yesterday = new Date(Date.parse(`${today}T00:00:00Z`) - 86_400_000)
    .toISOString()
    .slice(0, 10);
  if (iso === yesterday) return "Hier";

  return DATE_FMT.format(new Date(`${iso}T12:00:00Z`));
}

export function formatDayShort(iso: string): string {
  return SHORT_FMT.format(new Date(`${iso}T12:00:00Z`));
}

/** Résumé d'une série, adapté au type d'exercice. */
export function describeSet(set: {
  kind: string;
  reps: number | null;
  weight_kg: number | null;
  duration_sec: number | null;
  distance_km: number | null;
}): string {
  if (set.kind === "distance") {
    const parts = [formatKm(set.distance_km)];
    if (set.duration_sec) parts.push(formatDuration(set.duration_sec));
    return parts.join(" · ");
  }
  if (set.kind === "hold") return formatDuration(set.duration_sec);

  const weight = formatWeight(set.weight_kg);
  return weight ? `${set.reps ?? 0} × ${weight}` : `${set.reps ?? 0}`;
}
