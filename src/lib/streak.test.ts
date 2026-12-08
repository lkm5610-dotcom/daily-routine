import { describe, expect, it } from "vitest";
import { computeStreak } from "./streak";
import { addDays, isValidDateString, todayKST, weekday } from "./date";

const ALL = [0, 1, 2, 3, 4, 5, 6];
const set = (...d: string[]) => new Set(d);

describe("date", () => {
  it("KST 기준 오늘: UTC 2026-12-07 16:00 은 KST 12-08", () => {
    expect(todayKST(new Date("2026-12-07T16:00:00Z"))).toBe("2026-12-08");
  });
  it("날짜 형식 검증", () => {
    expect(isValidDateString("2026-02-30")).toBe(false);
    expect(isValidDateString("2026-12-08")).toBe(true);
  });
  it("요일", () => {
    expect(weekday("2026-12-08")).toBe(2); // 화요일
  });
});

describe("computeStreak", () => {
  const today = "2026-12-08"; // 화
  it("매일 습관: 오늘까지 3일 연속", () => {
    const r = computeStreak({ days: ALL, startDate: "2026-12-01", today, checked: set("2026-12-06", "2026-12-07", "2026-12-08") });
    expect(r.current).toBe(3);
  });
  it("오늘 아직 안 했으면 어제까지의 연속을 유지", () => {
    const r = computeStreak({ days: ALL, startDate: "2026-12-01", today, checked: set("2026-12-06", "2026-12-07") });
    expect(r.current).toBe(2);
  });
  it("어제를 빼먹으면 연속이 끊김", () => {
    const r = computeStreak({ days: ALL, startDate: "2026-12-01", today, checked: set("2026-12-05", "2026-12-06") });
    expect(r.current).toBe(0);
    expect(r.best).toBe(2);
  });
  it("평일 습관: 주말은 건너뛰고 금→월 연속", () => {
    const weekdays = [1, 2, 3, 4, 5];
    // 12-04 금, 12-07 월, 12-08 화
    const r = computeStreak({ days: weekdays, startDate: "2026-12-01", today, checked: set("2026-12-04", "2026-12-07", "2026-12-08") });
    expect(r.current).toBe(3);
  });
  it("생성일 이전은 실패로 치지 않음", () => {
    const r = computeStreak({ days: ALL, startDate: today, today, checked: set() });
    expect(r).toEqual({ current: 0, best: 0, rate30: 0 });
  });
  it("최근 30일 달성률", () => {
    const start = addDays(today, -9); // 10일간, 오늘 제외 9일이 분모
    const checked = set(...Array.from({ length: 9 }, (_, i) => addDays(start, i)).filter((_, i) => i % 3 !== 0));
    const r = computeStreak({ days: ALL, startDate: start, today, checked });
    expect(r.rate30).toBe(67); // 6/9
  });
});
