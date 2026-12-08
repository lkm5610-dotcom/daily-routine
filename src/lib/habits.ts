import type { SupabaseClient } from "@supabase/supabase-js";
import { addDays, toKSTDate, todayKST, weekday } from "./date";
import { computeStreak } from "./streak";
import type { Habit, HabitWithStats, HeatmapDay } from "./types";

const HISTORY_DAYS = 400;

/** 습관과 체크 기록을 불러와 습관별 체크 날짜 집합을 만든다. */
export async function loadHabitData(supabase: SupabaseClient, includeArchived = false) {
  const today = todayKST();
  let q = supabase.from("habits").select("*").order("sort_order").order("created_at");
  if (!includeArchived) q = q.eq("archived", false);
  const [{ data: habits, error: e1 }, { data: checks, error: e2 }] = await Promise.all([
    q,
    supabase.from("check_ins").select("habit_id, date").gte("date", addDays(today, -HISTORY_DAYS)),
  ]);
  if (e1 || e2) throw new Error((e1 ?? e2)!.message);

  const byHabit = new Map<string, Set<string>>();
  for (const c of checks ?? []) {
    if (!byHabit.has(c.habit_id)) byHabit.set(c.habit_id, new Set());
    byHabit.get(c.habit_id)!.add(c.date);
  }
  return { today, habits: (habits ?? []) as Habit[], byHabit };
}

export function withStats(habit: Habit, checked: Set<string>, today: string): HabitWithStats {
  const startDate = toKSTDate(habit.created_at);
  const s = computeStreak({ days: habit.days, startDate, checked, today });
  const recent = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(today, i - 6);
    return { date, scheduled: habit.days.includes(weekday(date)) && date >= startDate, checked: checked.has(date) };
  });
  return {
    ...habit,
    scheduledToday: habit.days.includes(weekday(today)),
    checkedToday: checked.has(today),
    ...s,
    recent,
  };
}

/** 날짜별 (해야 할 습관 수, 완료 수) — 히트맵용 */
export function buildHeatmap(habits: Habit[], byHabit: Map<string, Set<string>>, today: string, days: number): HeatmapDay[] {
  const out: HeatmapDay[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = addDays(today, -i);
    let due = 0;
    let done = 0;
    for (const h of habits) {
      if (date < toKSTDate(h.created_at) || !h.days.includes(weekday(date))) continue;
      due++;
      if (byHabit.get(h.id)?.has(date)) done++;
    }
    out.push({ date, due, done });
  }
  return out;
}
