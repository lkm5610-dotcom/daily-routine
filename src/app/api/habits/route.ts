import { NextResponse } from "next/server";
import { jsonError, readJson, requireUser } from "@/lib/api";
import { loadHabitData, withStats } from "@/lib/habits";
import { validateHabit } from "@/lib/validation";

// GET /api/habits  — 습관 목록 + 연속 기록/달성률
export async function GET(request: Request) {
  const auth = await requireUser();
  if (auth.error) return auth.error;
  const includeArchived = new URL(request.url).searchParams.get("archived") === "1";
  try {
    const { today, habits, byHabit } = await loadHabitData(auth.supabase, includeArchived);
    return NextResponse.json({
      today,
      habits: habits.map((h) => withStats(h, byHabit.get(h.id) ?? new Set(), today)),
    });
  } catch (e) {
    return jsonError((e as Error).message, 500);
  }
}

// POST /api/habits — 습관 추가
export async function POST(request: Request) {
  const auth = await requireUser();
  if (auth.error) return auth.error;
  const v = validateHabit(await readJson(request));
  if (!v.ok) return jsonError(v.error);

  const { count } = await auth.supabase.from("habits").select("id", { count: "exact", head: true }).eq("archived", false);
  if ((count ?? 0) >= 20) return jsonError("습관은 최대 20개까지 등록할 수 있습니다.");

  const { data, error } = await auth.supabase
    .from("habits")
    .insert({ ...v.value, sort_order: count ?? 0 })
    .select()
    .single();
  if (error) return jsonError(error.message, 500);
  return NextResponse.json({ habit: data }, { status: 201 });
}
