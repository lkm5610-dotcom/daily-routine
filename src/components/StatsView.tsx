"use client";

import { useEffect, useRef, useState } from "react";
import type { HabitWithStats, HeatmapDay } from "@/lib/types";
import { DAY_LABELS, api, Card, Spinner } from "./ui";

interface Stats {
  today: string;
  heatmap: HeatmapDay[];
  habits: HabitWithStats[];
  summary: { rate30: number; totalChecks: number; perfectDays: number; bestStreak: number };
}

function cellColor(d: HeatmapDay | null) {
  if (!d || d.due === 0) return "var(--line)";
  const r = d.done / d.due;
  if (r === 0) return "color-mix(in srgb, var(--line) 70%, var(--bg))";
  if (r < 0.5) return "color-mix(in srgb, var(--accent) 35%, var(--bg))";
  if (r < 1) return "color-mix(in srgb, var(--accent) 65%, var(--bg))";
  return "var(--accent)";
}

export function StatsView() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const heatmapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api<Stats>("/api/stats").then(setStats).catch((e) => setError(e.message));
  }, []);

  // 좁은 화면에서는 히트맵이 가로로 넘치므로 가장 최근 주(오른쪽 끝)가 보이도록 스크롤
  useEffect(() => {
    const el = heatmapRef.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, [stats]);

  if (!stats) return error ? <p className="text-red-500">{error}</p> : <Spinner />;

  // 히트맵: 열 = 주, 행 = 요일(일~토). 첫 열 앞부분은 빈 칸으로 채움
  const firstWeekday = new Date(`${stats.heatmap[0].date}T00:00:00Z`).getUTCDay();
  const cells: (HeatmapDay | null)[] = [...Array(firstWeekday).fill(null), ...stats.heatmap];
  const weeks: (HeatmapDay | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  const tiles = [
    { label: "30일 달성률", value: `${stats.summary.rate30}%` },
    { label: "최장 연속", value: `${stats.summary.bestStreak}일` },
    { label: "완벽한 날", value: `${stats.summary.perfectDays}일` },
    { label: "총 체크", value: `${stats.summary.totalChecks}회` },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {tiles.map((t) => (
          <Card key={t.label} className="py-3">
            <p className="text-xs text-muted">{t.label}</p>
            <p className="mt-1 text-2xl font-bold tabular-nums">{t.value}</p>
          </Card>
        ))}
      </div>

      <Card>
        <h2 className="mb-3 font-bold">최근 20주 기록</h2>
        <div ref={heatmapRef} className="flex gap-1 overflow-x-auto pb-1">
          <div className="sticky left-0 z-10 flex flex-col gap-1 bg-card pr-1 text-[10px] text-muted">
            {DAY_LABELS.map((d, i) => (
              <span key={d} className="h-3.5 leading-3.5">{i % 2 === 1 ? d : ""}</span>
            ))}
          </div>
          {weeks.map((w, i) => (
            <div key={i} className="flex flex-col gap-1">
              {Array.from({ length: 7 }, (_, j) => w[j] ?? null).map((d, j) => (
                <span
                  key={j}
                  title={d ? `${d.date}: ${d.done}/${d.due}` : ""}
                  className={`size-3.5 rounded-[3px] ${d?.date === stats.today ? "ring-1 ring-fg" : ""}`}
                  style={{ background: d ? cellColor(d) : "transparent" }}
                />
              ))}
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-end gap-1 text-[11px] text-muted">
          적음
          {[{ due: 1, done: 0 }, { due: 3, done: 1 }, { due: 3, done: 2 }, { due: 1, done: 1 }].map((d, i) => (
            <span key={i} className="size-3 rounded-[3px]" style={{ background: cellColor({ date: "", ...d }) }} />
          ))}
          많음
        </div>
      </Card>

      <Card>
        <h2 className="mb-4 font-bold">습관별 최근 30일 달성률</h2>
        {stats.habits.length === 0 && <p className="text-sm text-muted">습관을 추가하면 통계가 표시돼요.</p>}
        <ul className="space-y-4">
          {[...stats.habits]
            .sort((a, b) => b.rate30 - a.rate30)
            .map((h) => (
              <li key={h.id}>
                <div className="mb-1.5 flex items-baseline justify-between gap-2 text-sm">
                  <span className="truncate font-medium">
                    {h.emoji} {h.name}
                  </span>
                  <span className="shrink-0 text-muted tabular-nums">
                    🔥 {h.current} · 최장 {h.best} · <b className="text-fg">{h.rate30}%</b>
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-line">
                  <div className="h-full rounded-full transition-all" style={{ width: `${h.rate30}%`, background: h.color }} />
                </div>
              </li>
            ))}
        </ul>
      </Card>
    </div>
  );
}
