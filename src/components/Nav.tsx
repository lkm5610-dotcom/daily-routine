"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "오늘" },
  { href: "/habits", label: "습관 관리" },
  { href: "/stats", label: "통계" },
];

export function Nav({ email }: { email: string }) {
  const path = usePathname();
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-card/90 backdrop-blur">
      <div className="mx-auto flex max-w-2xl items-center gap-1 px-4 py-3 whitespace-nowrap">
        <Link href="/" className="mr-1 text-lg font-bold tracking-tight">
          🔥<span className="hidden sm:inline"> 데일리 루틴</span>
        </Link>
        <nav className="flex flex-1 gap-1 text-sm">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-lg px-2.5 py-1.5 transition ${
                path === l.href ? "bg-accent/15 font-semibold text-accent" : "text-muted hover:bg-line/60"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <form action="/auth/signout" method="post">
          <button title={email} className="rounded-lg px-2 py-1.5 text-sm text-muted hover:bg-line/60">
            로그아웃
          </button>
        </form>
      </div>
    </header>
  );
}
