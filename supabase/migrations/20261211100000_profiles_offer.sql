-- The intro card now says who I am, what I am looking for and what I can
-- offer the room. The offer is a sixth profile answer.
--
-- Nullable on purpose: profiles saved before this field existed have no
-- offer yet. The app requires it when the profile is saved and before a card
-- is generated (validateProfile), so no new card is written without one.
-- Row Level Security is unchanged: the existing owner-only policies on
-- public.profiles cover every column.
alter table public.profiles
  add column offer text
    check (offer is null or char_length(offer) between 1 and 160);
