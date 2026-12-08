// 서버(API Route)에서 사용하는 입력 검증. DB의 CHECK 제약과 같은 규칙을 먼저 걸러 친절한 오류 메시지를 준다.

export interface HabitInput {
  name: string;
  emoji: string;
  color: string;
  days: number[];
}

export type ValidationResult<T> = { ok: true; value: T } | { ok: false; error: string };

export const COLORS = ["#22c55e", "#3b82f6", "#f59e0b", "#ef4444", "#a855f7", "#ec4899", "#14b8a6", "#64748b"];

export function validateHabit(body: unknown, partial = false): ValidationResult<Partial<HabitInput>> {
  if (typeof body !== "object" || body === null) return { ok: false, error: "잘못된 요청 형식입니다." };
  const b = body as Record<string, unknown>;
  const out: Partial<HabitInput> = {};

  if (b.name !== undefined || !partial) {
    if (typeof b.name !== "string") return { ok: false, error: "습관 이름을 입력해 주세요." };
    const name = b.name.trim();
    if (name.length < 1) return { ok: false, error: "습관 이름을 입력해 주세요." };
    if (name.length > 50) return { ok: false, error: "습관 이름은 50자 이하로 입력해 주세요." };
    out.name = name;
  }

  if (b.emoji !== undefined) {
    if (typeof b.emoji !== "string" || b.emoji.trim().length === 0 || b.emoji.length > 8)
      return { ok: false, error: "이모지가 올바르지 않습니다." };
    out.emoji = b.emoji.trim();
  }

  if (b.color !== undefined) {
    if (typeof b.color !== "string" || !/^#[0-9a-fA-F]{6}$/.test(b.color))
      return { ok: false, error: "색상 형식이 올바르지 않습니다." };
    out.color = b.color;
  }

  if (b.days !== undefined || !partial) {
    if (!Array.isArray(b.days)) return { ok: false, error: "반복 요일을 선택해 주세요." };
    const days = [...new Set(b.days)];
    if (days.length === 0) return { ok: false, error: "반복 요일을 하나 이상 선택해 주세요." };
    if (!days.every((d) => Number.isInteger(d) && (d as number) >= 0 && (d as number) <= 6))
      return { ok: false, error: "반복 요일 값이 올바르지 않습니다." };
    out.days = (days as number[]).sort((a, b) => a - b);
  }

  return { ok: true, value: out };
}
