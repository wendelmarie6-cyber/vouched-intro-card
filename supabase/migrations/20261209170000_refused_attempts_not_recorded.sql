-- From the review of PR #1: a refused attempt was still recorded, so a
-- founder clicking Regenerate while blocked kept the count above the limit
-- and stayed blocked for as long as they kept clicking. Now an attempt is
-- recorded only while the caller is under the limit.
--
-- The limit and the window are passed in from lib/card.ts, so the rule has
-- one home. A caller passing a bigger limit through the REST API only adds
-- rows to their own count; the paid model call is made only by the server
-- action, which passes the constants.

drop function public.record_generation_attempt();

create function public.record_generation_attempt(p_limit integer, p_window_minutes integer)
  returns integer
  language plpgsql
  security invoker
  set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  recent integer;
begin
  if me is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(me::text, 0));
  select count(*) into recent
    from public.generation_attempts
    where user_id = me
      and created_at > now() - make_interval(mins => p_window_minutes);
  if recent < p_limit then
    insert into public.generation_attempts (user_id) values (me);
  end if;
  -- This attempt included, recorded or not; above p_limit means refused.
  return recent + 1;
end;
$$;

revoke execute on function public.record_generation_attempt(integer, integer) from public, anon;
grant execute on function public.record_generation_attempt(integer, integer) to authenticated;
