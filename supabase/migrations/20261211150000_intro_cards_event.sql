-- One card per event: a founder names the round the card is for (a
-- Stammtisch, a Table) and keeps one card for each.
--
-- Row Level Security is unchanged: the owner-only policies on
-- public.intro_cards cover the new column and the function below runs as
-- the caller (security invoker), so it can touch only the caller's rows.

alter table public.intro_cards add column event text;

-- Cards written before events existed get a name of their own, so the
-- column can be required and stays unique per founder.
update public.intro_cards
  set event = 'Earlier card ' || left(id::text, 8)
  where event is null;

-- 80 characters: the same limit as EVENT_LIMIT in lib/card.ts.
alter table public.intro_cards
  alter column event set not null,
  add constraint intro_cards_event_length check (char_length(event) between 1 and 80);

-- One card per event and founder; case does not make a different event
-- (sameEvent in lib/card.ts is the same rule, checked first for a polite
-- message).
create unique index intro_cards_one_per_event
  on public.intro_cards (user_id, lower(event));

-- The founder names the event when creating a card and may rename it.
-- Renaming does not mark the card as edited: the trigger watches only body
-- and question.
grant insert (event) on public.intro_cards to authenticated;
grant update (event) on public.intro_cards to authenticated;

-- "Let the AI write it again": the old card is replaced by a new one in one
-- transaction. A fresh row rather than an update, because the model's text
-- is not an edit by the founder, and the edited trigger stays the only
-- place that decides "edited". Returns the new card's id, or null when the
-- caller has no card with that id.
create function public.replace_card(p_id uuid, p_body text, p_question text, p_model text)
  returns uuid
  language plpgsql
  security invoker
  set search_path = ''
as $$
declare
  v_event text;
  v_id uuid;
begin
  delete from public.intro_cards where id = p_id returning event into v_event;
  if v_event is null then
    return null;
  end if;
  insert into public.intro_cards (event, body, question, model)
    values (v_event, p_body, p_question, p_model)
    returning id into v_id;
  return v_id;
end;
$$;

revoke execute on function public.replace_card(uuid, text, text, text) from public, anon;
grant execute on function public.replace_card(uuid, text, text, text) to authenticated;
