-- From the first /security-scan (docs/security-scan.md).
--
-- 1. The hourly cost ceiling counted existing cards, so deleting a card, or
--    moving its created_at back through the REST API, gave a slot back, and a
--    failed or parallel model call was never counted at all. It now counts
--    attempts in their own table, which users can insert into but never
--    update or delete, written before the model is called, under a per-user
--    lock.
-- 2. The owner could update every column of their cards, including edited,
--    model and created_at. Now only body and question can be changed, and a
--    trigger marks every change as edited.

create table public.generation_attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create index generation_attempts_user_id_created_at_idx
  on public.generation_attempts (user_id, created_at desc);

alter table public.generation_attempts enable row level security;

-- Read and insert only. No update or delete policy, on purpose: an attempt
-- that could be removed would not limit anything.
create policy "Founders read their own attempts" on public.generation_attempts
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Founders record their own attempts" on public.generation_attempts
  for insert to authenticated with check ((select auth.uid()) = user_id);

revoke all on public.generation_attempts from anon;
revoke update, delete, truncate on public.generation_attempts from authenticated;
-- Only the defaults may be written: no backdated created_at.
revoke insert on public.generation_attempts from authenticated;
grant insert (user_id) on public.generation_attempts to authenticated;

-- Records one attempt and returns how many the caller made in the last hour,
-- this one included. security invoker: it runs with the caller's rights, so
-- the policies above apply. The transaction-scoped advisory lock serialises
-- parallel calls of the same user, so thirty simultaneous requests count
-- 1, 2, 3 … instead of all seeing the same number.
create function public.record_generation_attempt() returns integer
  language plpgsql
  security invoker
  set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  attempts integer;
begin
  if me is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(me::text, 0));
  insert into public.generation_attempts (user_id) values (me);
  select count(*) into attempts
    from public.generation_attempts
    where user_id = me and created_at > now() - interval '1 hour';
  return attempts;
end;
$$;

revoke execute on function public.record_generation_attempt() from public, anon;
grant execute on function public.record_generation_attempt() to authenticated;

-- Cards: column-level privileges on top of the row-level policies.
revoke insert, update on public.intro_cards from authenticated;
grant insert (body, question, model) on public.intro_cards to authenticated;
grant update (body, question) on public.intro_cards to authenticated;
revoke all on public.intro_cards from anon;
revoke all on public.profiles from anon;

create function public.mark_card_edited() returns trigger
  language plpgsql
  set search_path = ''
as $$
begin
  new.edited := true;
  return new;
end;
$$;

create trigger intro_cards_mark_edited before update of body, question
  on public.intro_cards
  for each row execute function public.mark_card_edited();

-- "Delete my data" also removes the attempts. The cascade from auth.users
-- would do it; the explicit line keeps every table visible in one place.
create or replace function public.delete_my_account() returns void
  language plpgsql
  security definer
  set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
begin
  if me is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  delete from public.generation_attempts where user_id = me;
  delete from public.intro_cards where user_id = me;
  delete from public.profiles where user_id = me;
  delete from auth.users where id = me;
end;
$$;

revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
