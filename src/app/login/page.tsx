"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/client";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "info"; text: string } | null>(
    params.get("error") ? { type: "error", text: "인증에 실패했습니다. 다시 시도해 주세요." } : null,
  );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    const supabase = createClient();
    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setMessage({
          type: "error",
          text: error.message.includes("Email not confirmed")
            ? "이메일 인증이 아직 완료되지 않았습니다. 메일함을 확인해 주세요."
            : "이메일 또는 비밀번호가 올바르지 않습니다.",
        });
      } else {
        router.replace("/");
        router.refresh();
      }
    } else {
      if (password.length < 6) {
        setMessage({ type: "error", text: "비밀번호는 6자 이상이어야 합니다." });
        setLoading(false);
        return;
      }
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${location.origin}/auth/callback` },
      });
      if (error) setMessage({ type: "error", text: error.message });
      else if (data.session) {
        router.replace("/");
        router.refresh();
      } else setMessage({ type: "info", text: "가입 확인 메일을 보냈습니다. 메일의 링크를 누르면 로그인됩니다." });
    }
    setLoading(false);
  }

  return (
    <div className="mx-auto mt-10 max-w-sm">
      <div className="mb-8 text-center">
        <div className="text-5xl">🔥</div>
        <h1 className="mt-3 text-2xl font-bold">데일리 루틴</h1>
        <p className="mt-1 text-sm text-muted">매일의 작은 습관을 체크하고 연속 기록을 쌓아 보세요.</p>
      </div>
      <div className="rounded-2xl border border-line bg-card p-6 shadow-sm">
        <div className="mb-5 grid grid-cols-2 rounded-xl bg-bg p-1 text-sm">
          {(["login", "signup"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                setMessage(null);
              }}
              className={`rounded-lg py-2 ${mode === m ? "bg-card font-semibold shadow-sm" : "text-muted"}`}
            >
              {m === "login" ? "로그인" : "회원가입"}
            </button>
          ))}
        </div>
        <form onSubmit={submit} className="space-y-3">
          <input
            type="email"
            required
            placeholder="이메일"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-line bg-bg px-4 py-3 outline-none focus:border-accent"
          />
          <input
            type="password"
            required
            placeholder="비밀번호 (6자 이상)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-line bg-bg px-4 py-3 outline-none focus:border-accent"
          />
          {message && (
            <p className={`text-sm ${message.type === "error" ? "text-red-500" : "text-accent"}`}>{message.text}</p>
          )}
          <button
            disabled={loading}
            className="w-full rounded-xl bg-accent py-3 font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "처리 중…" : mode === "login" ? "로그인" : "가입하기"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
