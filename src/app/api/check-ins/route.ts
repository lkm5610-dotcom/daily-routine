import { NextResponse } from "next/server";
import { jsonError, readJson, requireUser } from "@/lib/api";
import { diffDays, isValidDateString, todayKST, toKSTDate, weekday } from "@/lib/date";

const MAX_BACKFILL_DAYS = 7;

// POST /api/check-ins  { habitId, date, done }  — 체크 / 체크 해제
export async function POST(request: Request) {
  const auth = await requireUser();
  if (auth.error) return auth.error;

  const body = (await readJson(request)) as { habitId?: unknown; date?: unknown; done?: unknown } | null;
  if (!body || typeof body.habitId !== "string" || typeof body.done !== "boolean")
    return jsonError("잘못된 요청 형식입니다.");
  const date = body.date ?? todayKST();
  if (!isValidDateString(date)) return jsonError("날짜 형식이 올바르지 않습니다. (YYYY-MM-DD)");

  // 검증 1: 미래 날짜 / 너무 오래된 날짜 금지
  const today = todayKST();
  const ago = diffDays(today, date);
  if (ago < 0) return jsonError("미래 날짜는 체크할 수 없습니다.");
  if (ago > MAX_BACKFILL_DAYS) return jsonError(`최근 ${MAX_BACKFILL_DAYS}일 이내의 기록만 수정할 수 있습니다.`);

  // 검증 2: 본인 습관인지(RLS), 보관되지 않았는지, 해당 요일에 해야 하는 습관인지, 생성일 이후인지
  const { data: habit } = await auth.supabase
    .from("habits")
    .select("id, days, archived, created_at")
    .eq("id", body.habitId)
    .maybeSingle();
  if (!habit) return jsonError("습관을 찾을 수 없습니다.", 404);
  if (habit.archived) return jsonError("보관된 습관은 체크할 수 없습니다.");
  if (!habit.days.includes(weekday(date))) return jsonError("이 날은 쉬는 요일입니다.");
  if (date < toKSTDate(habit.created_at)) return jsonError("습관을 만들기 전 날짜는 체크할 수 없습니다.");

  if (body.done) {
    // unique(habit_id, date) + upsert 로 중복 체크 방지
    const { error } = await auth.supabase
      .from("check_ins")
      .upsert({ habit_id: habit.id, date }, { onConflict: "habit_id,date", ignoreDuplicates: true });
    if (error) return jsonError(error.message, 500);
  } else {
    const { error } = await auth.supabase.from("check_ins").delete().eq("habit_id", habit.id).eq("date", date);
    if (error) return jsonError(error.message, 500);
  }
  return NextResponse.json({ habitId: habit.id, date, done: body.done });
}
