-- 001_tables.sql
-- 테이블 3개: saved_results(저장한 결과), closet_items(내 옷장, 2순위), ai_usage(하루 분석 횟수 기록)
-- 기술명세서 6.1 참고. RLS · 정책은 002_rls.sql 에서 켠다.

create table if not exists public.saved_results (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null default auth.uid()
                    references auth.users (id) on delete cascade,
  score             int  not null check (score between 0 and 100),
  result            jsonb not null,
  target_image_path text not null,
  owned_image_paths text[] not null
                    check (cardinality(owned_image_paths) between 1 and 3),
  created_at        timestamptz not null default now()
);

-- 목록 조회(본인 것 최신순)용 인덱스
create index if not exists saved_results_user_created_idx
  on public.saved_results (user_id, created_at desc);

create table if not exists public.closet_items (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid()
             references auth.users (id) on delete cascade,
  image_path text not null,
  created_at timestamptz not null default now()
);

create index if not exists closet_items_user_created_idx
  on public.closet_items (user_id, created_at desc);

create table if not exists public.ai_usage (
  id         bigint generated always as identity primary key,
  user_id    uuid not null default auth.uid()
             references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- 최근 24시간 건수 확인용 인덱스
create index if not exists ai_usage_user_created_idx
  on public.ai_usage (user_id, created_at desc);
