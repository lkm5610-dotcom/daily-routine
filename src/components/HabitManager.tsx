"use client";

import { useCallback, useEffect, useState } from "react";
import type { HabitWithStats } from "@/lib/types";
import { COLORS } from "@/lib/validation";
import { DAY_LABELS, api, Card, daysText, Spinner } from "./ui";

const EMOJIS = ["✅", "💧", "🏃", "📖", "🧘", "💪", "🥗", "😴", "✍️", "🇬🇧", "💊", "🧹", "📝", "🎸", "🚶", "📵"];
const PRESETS: { label: string; days: number[] }[] = [
  { label: "매일", days: [0, 1, 2, 3, 4, 5, 6] },
  { label: "평일", days: [1, 2, 3, 4, 5] },
  { label: "주말", days: [0, 6] },
];

interface Form {
  name: string;
  emoji: string;
  color: string;
  days: number[];
}
const EMPTY: Form = { name: "", emoji: "✅", color: COLORS[0], days: [0, 1, 2, 3, 4, 5, 6] };

export function HabitManager() {
  const [habits, setHabits] = useState<HabitWithStats[] | null>(null);
  const [form, setForm] = useState<Form>(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const d = await api<{ habits: HabitWithStats[] }>("/api/habits?archived=1");
      setHabits(d.habits);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      if (editingId) await api(`/api/habits/${editingId}`, { method: "PATCH", body: JSON.stringify(form) });
      else await api("/api/habits", { method: "POST", body: JSON.stringify(form) });
      setForm(EMPTY);
      setEditingId(null);
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
    setSaving(false);
  }

  async function action(fn: () => Promise<unknown>) {
    setError(null);
    try {
      await fn();
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  function startEdit(h: HabitWithStats) {
    setEditingId(h.id);
    setForm({ name: h.name, emoji: h.emoji, color: h.color, days: h.days });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function move(index: number, dir: -1 | 1) {
    if (!habits) return;
    const active = habits.filter((h) => !h.archived);
    const target = index + dir;
    if (target < 0 || target >= active.length) return;
    const reordered = [...active];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    await action(() =>
      Promise.all(
        reordered.map((h, i) =>
          h.sort_order === i ? null : api(`/api/habits/${h.id}`, { method: "PATCH", body: JSON.stringify({ sort_order: i }) }),
        ),
      ),
    );
  }

  const toggleDay = (d: number) =>
    setForm((f) => ({ ...f, days: f.days.includes(d) ? f.days.filter((x) => x !== d) : [...f.days, d].sort() }));

  const active = habits?.filter((h) => !h.archived) ?? [];
  const archived = habits?.filter((h) => h.archived) ?? [];

  return (
    <div className="space-y-6">
      <Card>
        <h2 className="mb-4 text-lg font-bold">{editingId ? "습관 수정" : "새 습관 추가"}</h2>
        <form onSubmit={submit} className="space-y-4">
          <div className="flex gap-2">
            <span
              className="grid size-12 shrink-0 place-items-center rounded-xl border-2 text-2xl"
              style={{ borderColor: form.color }}
            >
              {form.emoji}
            </span>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="예: 물 2L 마시기"
              maxLength={50}
              className="w-full rounded-xl border border-line bg-bg px-4 outline-none focus:border-accent"
            />
          </div>

          <div>
            <p className="mb-2 text-sm text-muted">아이콘</p>
            <div className="flex flex-wrap gap-1.5">
              {EMOJIS.map((em) => (
                <button
                  type="button"
                  key={em}
                  onClick={() => setForm({ ...form, emoji: em })}
                  className={`size-9 rounded-lg text-lg ${form.emoji === em ? "bg-accent/20 ring-2 ring-accent" : "bg-bg"}`}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm text-muted">색상</p>
            <div className="flex gap-2">
              {COLORS.map((c) => (
                <button
                  type="button"
                  key={c}
                  aria-label={c}
                  onClick={() => setForm({ ...form, color: c })}
                  className={`size-8 rounded-full ${form.color === c ? "ring-2 ring-fg ring-offset-2 ring-offset-card" : ""}`}
                  style={{ background: c }}
                />
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm text-muted">반복 요일</p>
            <div className="flex flex-wrap items-center gap-1.5">
              {DAY_LABELS.map((label, d) => (
                <button
                  type="button"
                  key={d}
                  onClick={() => toggleDay(d)}
                  className={`size-9 rounded-full text-sm font-medium ${
                    form.days.includes(d) ? "text-white" : "bg-bg text-muted"
                  } ${d === 0 ? "text-red-400" : ""}`}
                  style={form.days.includes(d) ? { background: form.color, color: "white" } : undefined}
                >
                  {label}
                </button>
              ))}
              <span className="mx-1 h-5 w-px bg-line" />
              {PRESETS.map((p) => (
                <button
                  type="button"
                  key={p.label}
                  onClick={() => setForm({ ...form, days: p.days })}
                  className="rounded-lg bg-bg px-2.5 py-1.5 text-xs text-muted hover:text-fg"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <div className="flex gap-2">
            <button
              disabled={saving}
              className="flex-1 rounded-xl bg-accent py-3 font-semibold text-white hover:opacity-90 disabled:opacity-50"
            >
              {saving ? "저장 중…" : editingId ? "수정 저장" : "추가하기"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY);
                }}
                className="rounded-xl border border-line px-5"
              >
                취소
              </button>
            )}
          </div>
        </form>
      </Card>

      {!habits ? (
        <Spinner />
      ) : (
        <>
          <section>
            <h2 className="mb-3 font-bold">내 습관 {active.length}개</h2>
            {active.length === 0 && <p className="text-sm text-muted">위에서 첫 습관을 추가해 보세요.</p>}
            <ul className="space-y-2">
              {active.map((h, i) => (
                <li key={h.id}>
                  <Card className="flex items-center gap-3 py-3">
                    <div className="flex flex-col">
                      <button onClick={() => move(i, -1)} disabled={i === 0} className="px-1 text-xs text-muted disabled:opacity-20" aria-label="위로">▲</button>
                      <button onClick={() => move(i, 1)} disabled={i === active.length - 1} className="px-1 text-xs text-muted disabled:opacity-20" aria-label="아래로">▼</button>
                    </div>
                    <span className="grid size-10 place-items-center rounded-xl text-xl" style={{ background: `${h.color}22` }}>
                      {h.emoji}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{h.name}</p>
                      <p className="text-xs text-muted">
                        {daysText(h.days)} · 🔥 {h.current}일 · 30일 달성률 {h.rate30}%
                      </p>
                    </div>
                    <button onClick={() => startEdit(h)} className="rounded-lg px-2 py-1 text-sm text-muted hover:bg-line/60">수정</button>
                    <button
                      onClick={() => action(() => api(`/api/habits/${h.id}`, { method: "PATCH", body: JSON.stringify({ archived: true }) }))}
                      className="rounded-lg px-2 py-1 text-sm text-muted hover:bg-line/60"
                    >
                      보관
                    </button>
                  </Card>
                </li>
              ))}
            </ul>
          </section>

          {archived.length > 0 && (
            <section>
              <h2 className="mb-1 font-bold text-muted">보관함 {archived.length}개</h2>
              <p className="mb-3 text-xs text-muted">보관한 습관은 오늘 목록에서 빠지지만 기록은 남아 있어요.</p>
              <ul className="space-y-2">
                {archived.map((h) => (
                  <li key={h.id}>
                    <Card className="flex items-center gap-3 py-3 opacity-70">
                      <span className="text-xl">{h.emoji}</span>
                      <p className="flex-1 truncate">{h.name}</p>
                      <button
                        onClick={() => action(() => api(`/api/habits/${h.id}`, { method: "PATCH", body: JSON.stringify({ archived: false }) }))}
                        className="rounded-lg px-2 py-1 text-sm text-muted hover:bg-line/60"
                      >
                        복원
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`'${h.name}'과(와) 모든 체크 기록을 삭제할까요? 되돌릴 수 없습니다.`))
                            action(() => api(`/api/habits/${h.id}`, { method: "DELETE" }));
                        }}
                        className="rounded-lg px-2 py-1 text-sm text-red-500 hover:bg-red-500/10"
                      >
                        삭제
                      </button>
                    </Card>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}
