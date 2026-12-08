export const DAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"];

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-line bg-card p-4 shadow-sm ${className}`}>{children}</div>;
}

export function daysText(days: number[]) {
  if (days.length === 7) return "매일";
  if (days.join() === "1,2,3,4,5") return "평일";
  if (days.join() === "0,6") return "주말";
  return days.map((d) => DAY_LABELS[d]).join("·");
}

export async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, headers: { "Content-Type": "application/json", ...init?.headers } });
  if (res.status === 204) return undefined as T;
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error ?? `요청 실패 (${res.status})`);
  return body as T;
}

export function Spinner() {
  return <div className="py-16 text-center text-muted">불러오는 중…</div>;
}
