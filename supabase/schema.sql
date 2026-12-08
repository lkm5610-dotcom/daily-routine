-- daily-routine 데이터베이스 스키마
-- Supabase 대시보드 > SQL Editor 에 전체를 붙여 넣고 Run 하세요. (여러 번 실행해도 안전)

-- 1) 습관 테이블 -------------------------------------------------------------
create table if not exists public.habits (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 50),
  emoji       text not null default '✅' check (char_length(emoji) <= 8),
  color       text not null default '#22c55e' check (color ~ '^#[0-9a-fA-F]{6}$'),
  -- 반복 요일: 0=일, 1=월, ... 6=토
  days        smallint[] not null default '{0,1,2,3,4,5,6}'
              check (cardinality(days) between 1 and 7 and days <@ '{0,1,2,3,4,5,6}'::smallint[]),
  sort_order  int not null default 0,
  archived    boolean not null default false,
  created_at  timestamptz not null default now()
);

create index if not exists habits_user_idx on public.habits (user_id);

-- 2) 체크 기록 테이블 (습관 x 날짜 당 1행) -------------------------------------
create table if not exists public.check_ins (
  id          uuid primary key default gen_random_uuid(),
  habit_id    uuid not null references public.habits(id) on delete cascade,
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  date        date not null,
  created_at  timestamptz not null default now(),
  unique (habit_id, date)          -- 같은 날 중복 체크 방지
);

create index if not exists check_ins_user_date_idx on public.check_ins (user_id, date);

-- 3) 행 수준 보안 (RLS): 로그인한 본인 데이터만 접근 ---------------------------
alter table public.habits    enable row level security;
alter table public.check_ins enable row level security;

drop policy if exists "habits: own rows" on public.habits;
create policy "habits: own rows" on public.habits
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "check_ins: own rows" on public.check_ins;
create policy "check_ins: own rows" on public.check_ins
  for all to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.habits h where h.id = habit_id and h.user_id = auth.uid())
  );

-- 4) API 권한 (로그인 사용자만, 비로그인(anon)은 접근 불가) --------------------
grant select, insert, update, delete on public.habits, public.check_ins to authenticated;
revoke all on public.habits, public.check_ins from anon;
