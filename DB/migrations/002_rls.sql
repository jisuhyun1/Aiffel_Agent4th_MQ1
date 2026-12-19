-- 002_rls.sql
-- 모든 테이블에 RLS(행 수준 보안)를 켜고, 로그인한 사용자(authenticated)가 "본인 행"만 다루게 한다.
-- 기술명세서 6.2 참고.
--   saved_results / closet_items : select · insert · delete 본인만, update 없음
--   ai_usage                     : select · insert 본인만, update · delete 없음 (기록 삭제로 횟수 제한 우회 방지)
-- anon(비로그인)에는 정책도 권한도 주지 않는다.

alter table public.saved_results enable row level security;
alter table public.closet_items  enable row level security;
alter table public.ai_usage      enable row level security;

-- 방어를 한 겹 더: 비로그인 역할의 테이블 권한 자체를 회수하고,
-- 로그인 사용자에게도 쓰지 않는 update 권한은 주지 않는다.
revoke all on table public.saved_results from anon;
revoke all on table public.closet_items  from anon;
revoke all on table public.ai_usage      from anon;
revoke update, truncate, references, trigger on table public.saved_results from authenticated;
revoke update, truncate, references, trigger on table public.closet_items  from authenticated;
revoke update, delete, truncate, references, trigger on table public.ai_usage from authenticated;

-- saved_results
create policy "saved_results_select_own" on public.saved_results
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "saved_results_insert_own" on public.saved_results
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "saved_results_delete_own" on public.saved_results
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- closet_items
create policy "closet_items_select_own" on public.closet_items
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "closet_items_insert_own" on public.closet_items
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "closet_items_delete_own" on public.closet_items
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- ai_usage (delete 정책 없음)
create policy "ai_usage_select_own" on public.ai_usage
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "ai_usage_insert_own" on public.ai_usage
  for insert to authenticated
  with check ((select auth.uid()) = user_id);
