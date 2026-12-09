-- Two tables with user data, each with Row Level Security and its policies
-- in this same migration. Every policy compares (select auth.uid()) with the
-- owner column and applies to authenticated users only; anonymous requests
-- see nothing and may write nothing.

-- profiles: one row per founder, keyed by the auth user.
create table public.profiles (
  user_id uuid primary key default auth.uid()
    references auth.users (id) on delete cascade,
  stage text not null
    check (stage in ('pre-seed', 'seed', 'series-a', 'later')),
  product text not null check (char_length(product) between 1 and 160),
  ideal_partner text not null check (char_length(ideal_partner) between 1 and 160),
  want_to_meet text not null check (char_length(want_to_meet) between 1 and 160),
  ask text not null check (char_length(ask) between 1 and 200),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Founders read their own profile" on public.profiles
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Founders create their own profile" on public.profiles
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Founders update their own profile" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Founders delete their own profile" on public.profiles
  for delete to authenticated using ((select auth.uid()) = user_id);

-- intro_cards: every generated card is kept, so the founder has a history.
create table public.intro_cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 600),
  question text not null check (char_length(question) between 2 and 200),
  model text not null,
  edited boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index intro_cards_user_id_created_at_idx
  on public.intro_cards (user_id, created_at desc);

alter table public.intro_cards enable row level security;

create policy "Founders read their own cards" on public.intro_cards
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Founders create their own cards" on public.intro_cards
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Founders update their own cards" on public.intro_cards
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Founders delete their own cards" on public.intro_cards
  for delete to authenticated using ((select auth.uid()) = user_id);

-- updated_at follows every update.
create function public.set_updated_at() returns trigger
  language plpgsql
  set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger profiles_set_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger intro_cards_set_updated_at before update on public.intro_cards
  for each row execute function public.set_updated_at();

-- "Delete my data" (GDPR Art. 17).
--
-- Deleting a sign-in account needs rights the publishable key does not have.
-- The alternative is the secret (service role) key in the app, which bypasses
-- every policy. Instead this one function runs with the owner's rights, and
-- is written so it can only ever delete the caller: it takes no argument,
-- reads the id from the caller's own token, and refuses when there is none.
-- Deleting the auth user cascades to profiles and intro_cards; the explicit
-- deletes first make that visible here instead of relying on the cascade.
create function public.delete_my_account() returns void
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
  delete from public.intro_cards where user_id = me;
  delete from public.profiles where user_id = me;
  delete from auth.users where id = me;
end;
$$;

revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
