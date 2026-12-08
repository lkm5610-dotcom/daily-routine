import { NextResponse } from "next/server";
import { jsonError, requireUser } from "@/lib/api";
import { buildHeatmap, loadHabitData, withStats } from "@/lib/habits";

const HEATMAP_WEEKS = 20;

// GET /api/stats — 히트맵 + 습관별 통계 + 요약
export async function GET() {
  const auth = await requireUser();
  if (auth.error) return auth.error;
  try {
    const { today, habits, byHabit } = await loadHabitData(auth.supabase);
    const heatmap = buildHeatmap(habits, byHabit, today, HEATMAP_WEEKS * 7);
    const stats = habits.map((h) => withStats(h, byHabit.get(h.id) ?? new Set(), today));
    const last30 = heatmap.slice(-30).filter((d) => d.date !== today || d.done > 0);
    const due = last30.reduce((s, d) => s + d.due, 0);
    const done = last30.reduce((s, d) => s + d.done, 0);
    const perfectDays = heatmap.filter((d) => d.due > 0 && d.done === d.due).length;
    return NextResponse.json({
      today,
      heatmap,
      habits: stats,
      summary: {
        rate30: due ? Math.round((done / due) * 100) : 0,
        totalChecks: [...byHabit.values()].reduce((s, set) => s + set.size, 0),
        perfectDays,
        bestStreak: Math.max(0, ...stats.map((s) => s.best)),
      },
    });
  } catch (e) {
    return jsonError((e as Error).message, 500);
  }
}
