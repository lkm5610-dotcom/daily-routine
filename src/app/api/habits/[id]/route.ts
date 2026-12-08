import { NextResponse } from "next/server";
import { jsonError, readJson, requireUser } from "@/lib/api";
import { validateHabit } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };
const UUID_RE = /^[0-9a-f-]{36}$/i;

// PATCH /api/habits/:id — 수정 (보관 처리 포함)
export async function PATCH(request: Request, { params }: Ctx) {
  const auth = await requireUser();
  if (auth.error) return auth.error;
  const { id } = await params;
  if (!UUID_RE.test(id)) return jsonError("잘못된 습관 ID입니다.");

  const body = await readJson(request);
  const v = validateHabit(body, true);
  if (!v.ok) return jsonError(v.error);
  const update: Record<string, unknown> = { ...v.value };
  const b = body as Record<string, unknown>;
  if (typeof b.archived === "boolean") update.archived = b.archived;
  if (Number.isInteger(b.sort_order)) update.sort_order = b.sort_order;
  if (Object.keys(update).length === 0) return jsonError("변경할 내용이 없습니다.");

  // RLS 때문에 남의 습관은 0행이 갱신되어 404가 된다.
  const { data, error } = await auth.supabase.from("habits").update(update).eq("id", id).select().maybeSingle();
  if (error) return jsonError(error.message, 500);
  if (!data) return jsonError("습관을 찾을 수 없습니다.", 404);
  return NextResponse.json({ habit: data });
}

// DELETE /api/habits/:id — 삭제 (체크 기록도 함께 삭제됨)
export async function DELETE(_request: Request, { params }: Ctx) {
  const auth = await requireUser();
  if (auth.error) return auth.error;
  const { id } = await params;
  if (!UUID_RE.test(id)) return jsonError("잘못된 습관 ID입니다.");

  const { data, error } = await auth.supabase.from("habits").delete().eq("id", id).select("id");
  if (error) return jsonError(error.message, 500);
  if (!data?.length) return jsonError("습관을 찾을 수 없습니다.", 404);
  return new NextResponse(null, { status: 204 });
}
