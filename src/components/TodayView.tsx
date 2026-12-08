"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { HabitWithStats } from "@/lib/types";
import { DAY_LABELS, api, Card, daysText, Spinner } from "./ui";

interface Data {
  today: string;
  habits: HabitWithStats[];
}

function formatToday(date: string) {
  const [, m, d] = date.split("-").map(Number);
  const w = new Date(`${date}T00:00:00Z`).getUTCDay();
  return `${m}월 ${d}일 ${DAY_LABELS[w]}요일`;
}

function ProgressRing({ value }: { value: number }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <svg width="84" height="84" viewBox="0 0 84 84" className="-rotate-90">
      <circle cx="42" cy="42" r={r} fill="none" stroke="var(--line)" strokeWidth="8" />
      <circle
        cx="42"
        cy="42"
        r={r}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - value)}
        className="transition-all duration-500"
      />
    </svg>
  );
}

export function TodayView() {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showRest, setShowRest] = useState(false);

  const load = useCallback(async () => {
    try {
      setData(await api<Data>("/api/habits"));
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function toggle(habit: HabitWithStats, date: string, done: boolean) {
    if (!data) return;
    setError(null);
    // 낙관적 업데이트: 화면 먼저 바꾸고, 서버에서 연속 기록을 다시 계산해 받아온다
    setData({
      ...data,
      habits: data.habits.map((h) =>
        h.id !== habit.id
          ? h
          : {
              ...h,
              checkedToday: date === data.today ? done : h.checkedToday,
              // 오늘 체크는 연속 기록도 즉시 반영 (서버 재계산 결과로 곧 덮어씀)
              ...(date === data.today && done !== h.checkedToday
                ? { current: Math.max(0, h.current + (done ? 1 : -1)), best: Math.max(h.best, h.current + (done ? 1 : 0)) }
                : {}),
              recent: h.recent.map((r) => (r.date === date ? { ...r, checked: done } : r)),
            },
      ),
    });
    try {
      await api("/api/check-ins", { method: "POST", body: JSON.stringify({ habitId: habit.id, date, done }) });
    } catch (e) {
      setError((e as Error).message);
    }
    load();
  }

  if (!data) return error ? <p className="text-red-500">{error}</p> : <Spinner />;

  const todays = data.habits.filter((h) => h.scheduledToday);
  const rest = data.habits.filter((h) => !h.scheduledToday);
  const done = todays.filter((h) => h.checkedToday).length;
  const ratio = todays.length ? done / todays.length : 0;

  return (
    <div className="space-y-5">
      <Card className="flex items-center gap-5">
        <div className="relative">
          <ProgressRing value={ratio} />
          <div className="absolute inset-0 grid place-items-center text-lg font-bold">{Math.round(ratio * 100)}%</div>
        </div>
        <div>
          <p className="text-sm text-muted">{formatToday(data.today)}</p>
          <h1 className="mt-0.5 text-xl font-bold">
            {todays.length === 0
              ? "오늘은 쉬는 날이에요"
              : done === todays.length
                ? "오늘 루틴 완료! 🎉"
                : `${todays.length - done}개 남았어요`}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {done} / {todays.length} 완료
          </p>
        </div>
      </Card>

      {error && <p className="rounded-xl bg-red-500/10 px-4 py-2 text-sm text-red-500">{error}</p>}

      {data.habits.length === 0 ? (
        <Card className="py-10 text-center">
          <p className="text-4xl">🌱</p>
          <p className="mt-3 font-semibold">아직 등록한 습관이 없어요</p>
          <Link href="/habits" className="mt-4 inline-block rounded-xl bg-accent px-5 py-2.5 font-semibold text-white">
            첫 습관 만들기
          </Link>
        </Card>
      ) : (
        <ul className="space-y-3">
          {todays.map((h) => (
            <HabitRow key={h.id} habit={h} today={data.today} onToggle={toggle} />
          ))}
        </ul>
      )}

      {rest.length > 0 && (
        <div>
          <button onClick={() => setShowRest(!showRest)} className="text-sm text-muted hover:text-fg">
            {showRest ? "▾" : "▸"} 오늘 쉬는 습관 {rest.length}개
          </button>
          {showRest && (
            <ul className="mt-3 space-y-3 opacity-70">
              {rest.map((h) => (
                <HabitRow key={h.id} habit={h} today={data.today} onToggle={toggle} />
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

function HabitRow({
  habit: h,
  today,
  onToggle,
}: {
  habit: HabitWithStats;
  today: string;
  onToggle: (h: HabitWithStats, date: string, done: boolean) => void;
}) {
  return (
    <li>
      <Card className="flex items-center gap-4">
        <button
          disabled={!h.scheduledToday}
          onClick={() => onToggle(h, today, !h.checkedToday)}
          aria-label={h.checkedToday ? "체크 해제" : "체크"}
          className="grid size-12 shrink-0 place-items-center rounded-2xl border-2 text-2xl transition active:scale-90 disabled:cursor-not-allowed"
          style={{
            borderColor: h.color,
            background: h.checkedToday ? h.color : "transparent",
          }}
        >
          {h.checkedToday ? <span className="text-white">✓</span> : h.emoji}
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className={`truncate font-semibold ${h.checkedToday ? "text-muted line-through" : ""}`}>{h.name}</p>
            <span className="shrink-0 rounded-md bg-line/60 px-1.5 py-0.5 text-xs text-muted">{daysText(h.days)}</span>
          </div>
          <div className="mt-2 flex gap-1.5" title="최근 7일 (지난 날도 눌러서 기록할 수 있어요)">
            {h.recent.map((r) => (
              <button
                key={r.date}
                disabled={!r.scheduled}
                onClick={() => onToggle(h, r.date, !r.checked)}
                className="flex flex-col items-center gap-0.5 disabled:cursor-default"
              >
                <span
                  className="size-4 rounded-full border"
                  style={{
                    borderColor: r.scheduled ? h.color : "var(--line)",
                    background: r.checked ? h.color : r.scheduled ? "transparent" : "var(--line)",
                    opacity: r.scheduled ? 1 : 0.5,
                  }}
                />
                <span className={`text-[10px] ${r.date === today ? "font-bold text-fg" : "text-muted"}`}>
                  {DAY_LABELS[new Date(`${r.date}T00:00:00Z`).getUTCDay()]}
                </span>
              </button>
            ))}
          </div>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-lg font-bold">🔥 {h.current}</p>
          <p className="text-xs text-muted">최장 {h.best}</p>
        </div>
      </Card>
    </li>
  );
}
