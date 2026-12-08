import { addDays, diffDays, weekday } from "./date";

export interface StreakInput {
  days: number[]; // 반복 요일 (0=일 ... 6=토)
  startDate: string; // 습관 생성일 (KST)
  checked: Set<string>; // 체크한 날짜들
  today: string; // 오늘 (KST)
}

export interface StreakResult {
  current: number; // 현재 연속 달성 횟수
  best: number; // 최장 연속 달성 횟수
  rate30: number; // 최근 30일 달성률 (0~100)
}

/**
 * 연속 기록 규칙
 * - 쉬는 요일(반복 요일이 아닌 날)은 연속을 끊지 않고 건너뛴다.
 * - 오늘이 해야 하는 날인데 아직 체크 전이면, 끊긴 것으로 보지 않고 어제까지의 연속을 보여 준다.
 * - 생성일 이전은 계산하지 않는다.
 */
export function computeStreak({ days, startDate, checked, today }: StreakInput): StreakResult {
  const scheduled = new Set(days);
  if (scheduled.size === 0 || diffDays(today, startDate) < 0) {
    return { current: 0, best: 0, rate30: 0 };
  }

  // 현재 연속: 오늘부터 과거로
  let current = 0;
  for (let d = today; diffDays(d, startDate) >= 0; d = addDays(d, -1)) {
    if (!scheduled.has(weekday(d))) continue;
    if (checked.has(d)) current++;
    else if (d === today) continue; // 오늘은 아직 기회가 남아 있음
    else break;
  }

  // 최장 연속: 생성일부터 오늘까지
  let best = 0;
  let run = 0;
  for (let d = startDate; diffDays(today, d) >= 0; d = addDays(d, 1)) {
    if (!scheduled.has(weekday(d))) continue;
    if (checked.has(d)) {
      run++;
      best = Math.max(best, run);
    } else if (d !== today) {
      run = 0;
    }
  }

  // 최근 30일 달성률: 해야 하는 날 중 체크한 비율 (오늘 미체크는 분모에서 제외)
  let due = 0;
  let done = 0;
  for (let i = 0; i < 30; i++) {
    const d = addDays(today, -i);
    if (diffDays(d, startDate) < 0) break;
    if (!scheduled.has(weekday(d))) continue;
    if (checked.has(d)) {
      due++;
      done++;
    } else if (d !== today) {
      due++;
    }
  }
  const rate30 = due === 0 ? 0 : Math.round((done / due) * 100);

  return { current, best: Math.max(best, current), rate30 };
}
