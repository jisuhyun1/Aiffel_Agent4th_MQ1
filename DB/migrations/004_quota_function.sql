-- 004_quota_function.sql
-- 하루 분석 횟수 차감 함수. 확인과 기록을 함수 하나에서 처리해 동시 요청으로 한도를 넘지 못하게 한다.
-- 기술명세서 6.4 참고.
--   반환: 남은 횟수 (한도 초과면 -1)
--   SECURITY INVOKER: 호출한 사용자 권한으로 실행 → ai_usage RLS 그대로 적용
--   search_path 고정, 실행 권한은 authenticated 에만

create or replace function public.consume_analysis_quota(p_limit int)
returns int
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid   uuid := auth.uid();
  v_count int;
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if p_limit is null or p_limit < 1 then
    raise exception 'invalid limit' using errcode = '22023';
  end if;

  -- 같은 사용자의 동시 요청을 한 줄로 세운다 (트랜잭션 끝나면 자동 해제)
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_uid::text, 0));

  select count(*) into v_count
  from public.ai_usage
  where user_id = v_uid
    and created_at > pg_catalog.now() - interval '24 hours';

  if v_count >= p_limit then
    return -1;
  end if;

  insert into public.ai_usage (user_id) values (v_uid);
  return p_limit - v_count - 1;
end;
$$;

revoke all on function public.consume_analysis_quota(int) from public, anon;
grant execute on function public.consume_analysis_quota(int) to authenticated;
