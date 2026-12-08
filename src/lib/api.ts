import { NextResponse } from "next/server";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

/** 로그인 사용자 확인. 실패 시 401 응답을 돌려준다. */
export async function requireUser(): Promise<
  { supabase: SupabaseClient; user: User; error?: never } | { error: NextResponse; supabase?: never; user?: never }
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: jsonError("로그인이 필요합니다.", 401) };
  return { supabase, user };
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}
