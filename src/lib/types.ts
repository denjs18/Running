export type ExerciseKind = "reps" | "hold" | "distance";

export type Category = "equilibre" | "push" | "pull" | "core" | "jambes" | "cardio";

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: "equilibre", label: "Équilibre" },
  { id: "push", label: "Push" },
  { id: "pull", label: "Pull" },
  { id: "core", label: "Abdos / gainage" },
  { id: "jambes", label: "Jambes" },
  { id: "cardio", label: "Cardio" },
];

export type Exercise = {
  id: number;
  name: string;
  category: Category;
  kind: ExerciseKind;
  supports_weight: boolean;
  emoji: string | null;
  sort_order: number;
  is_archived: boolean;
};

export type WorkoutSet = {
  id: number;
  session_id: number;
  exercise_id: number;
  position: number;
  reps: number | null;
  weight_kg: number | null;
  duration_sec: number | null;
  distance_km: number | null;
};

export type SetWithExercise = WorkoutSet & {
  name: string;
  kind: ExerciseKind;
  emoji: string | null;
  supports_weight: boolean;
  category: Category;
};

export type Session = {
  id: number;
  performed_on: string;
  title: string | null;
  notes: string | null;
};

export type SessionSummary = Session & {
  set_count: number;
  total_reps: number;
  total_hold_sec: number;
  total_km: number;
  exercise_names: string[];
};

export type HabitKind = "good" | "avoid";

export type Habit = {
  id: number;
  name: string;
  kind: HabitKind;
  group_name: string | null;
  emoji: string | null;
  sort_order: number;
  is_archived: boolean;
  target_per_week: number;
  auto_from_session: boolean;
};

/**
 * `null` = jour non renseigné, ce qui n'est pas un échec : on ne veut pas
 * qu'un jour oublié compte comme une rechute.
 */
export type HabitStatus = "win" | "miss" | null;

export type HabitToday = Habit & { status: HabitStatus };

export type HabitStats = Habit & {
  streak: number;
  wins_30: number;
  misses_30: number;
  logged_30: number;
  history: { day: string; status: HabitStatus }[];
};
