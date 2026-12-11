import "server-only";

import { isUuid } from "@/lib/access";
import { cardChanges, GENERATION_WINDOW_MINUTES, MAX_CARDS_PER_HOUR, sameEvent, type CardText } from "@/lib/card";
import type { ProfileInput, Stage } from "@/lib/profile";
import { createClient } from "@/lib/supabase/server";

/**
 * Every read and write in the app. No component calls supabase.from(...).
 *
 * Errors are thrown, never swallowed: a failed query must look like a
 * failure, not like an empty history.
 *
 * Nothing filters by user_id. The policies do that, for every route into the
 * database at once; a filter here would look like the protection and sooner
 * or later be moved. The one place a user id is written is the profile
 * upsert, where the primary key has to be named, and the insert policy
 * checks it against the caller's token.
 */

/** The caller already has a card for this event (unique index, see the migration). */
export class DuplicateEventError extends Error {}

function throwCardError(error: { code?: string }): never {
  if (error.code === "23505") throw new DuplicateEventError();
  throw error;
}

export type IntroCard = CardText & {
  id: string;
  event: string;
  model: string;
  edited: boolean;
  createdAt: string;
};

const CARD_SELECT = "id, event, body, question, model, edited, created_at";

type CardRow = {
  id: string;
  event: string;
  body: string;
  question: string;
  model: string;
  edited: boolean;
  created_at: string;
};

function toCard(row: CardRow): IntroCard {
  return {
    id: row.id,
    event: row.event,
    body: row.body,
    question: row.question,
    model: row.model,
    edited: row.edited,
    createdAt: row.created_at,
  };
}

export async function getProfile(): Promise<ProfileInput | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("stage, product, ideal_partner, want_to_meet, ask, offer")
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return {
    stage: data.stage as Stage,
    product: data.product,
    idealPartner: data.ideal_partner,
    wantToMeet: data.want_to_meet,
    ask: data.ask,
    // Profiles saved before the offer field existed have none yet; the
    // generate action asks for it before writing a card.
    offer: data.offer ?? "",
  };
}

export async function saveProfile(userId: string, profile: ProfileInput): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from("profiles").upsert({
    user_id: userId,
    stage: profile.stage,
    product: profile.product,
    ideal_partner: profile.idealPartner,
    want_to_meet: profile.wantToMeet,
    ask: profile.ask,
    offer: profile.offer,
  });
  if (error) throw error;
}

export async function listCards(): Promise<IntroCard[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("intro_cards")
    .select(CARD_SELECT)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data.map(toCard);
}

/**
 * Null when the id is not a card id, when the card does not exist and when
 * it is someone else's: the three look the same to the caller.
 */
export async function getCard(id: string): Promise<IntroCard | null> {
  if (!isUuid(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("intro_cards")
    .select(CARD_SELECT)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data ? toCard(data) : null;
}

/**
 * Records a generation attempt and returns the caller's attempts in the last
 * hour, this one included (see attemptAllowed in lib/card.ts).
 */
export async function recordGenerationAttempt(): Promise<number> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("record_generation_attempt", {
    p_limit: MAX_CARDS_PER_HOUR,
    p_window_minutes: GENERATION_WINDOW_MINUTES,
  });
  if (error) throw error;
  return data;
}

export async function insertCard(event: string, card: CardText, model: string): Promise<string> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("intro_cards")
    .insert({ event, body: card.body, question: card.question, model })
    .select("id")
    .single();
  if (error) throwCardError(error);
  return data.id;
}

export async function updateCard(id: string, event: string, card: CardText): Promise<boolean> {
  const saved = await getCard(id);
  if (!saved) return false;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("intro_cards")
    // `edited` is set by a trigger when body or question are written; users
    // may write only these three columns.
    .update(cardChanges(saved, { event, ...card }))
    .eq("id", id)
    .select("id");
  if (error) throwCardError(error);
  // Under RLS "not yours" and "does not exist" are both zero rows.
  return data.length > 0;
}

/**
 * Replaces a card with a new text from the model, in one transaction
 * (public.replace_card). Null when the caller has no card with this id.
 */
export async function replaceCard(id: string, card: CardText, model: string): Promise<string | null> {
  if (!isUuid(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("replace_card", {
    p_id: id,
    p_body: card.body,
    p_question: card.question,
    p_model: model,
  });
  if (error) throw error;
  return data;
}

/** Whether the caller already has a card for this event, other than `exceptId`. */
export async function hasCardForEvent(event: string, exceptId?: string): Promise<boolean> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("intro_cards").select("id, event");
  if (error) throw error;
  return data.some((row) => row.id !== exceptId && sameEvent(row.event, event));
}

export async function deleteCard(id: string): Promise<void> {
  if (!isUuid(id)) return;
  const supabase = await createClient();
  const { error } = await supabase.from("intro_cards").delete().eq("id", id);
  if (error) throw error;
}

/** Removes every row of the caller and their sign-in account. */
export async function deleteMyAccount(): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("delete_my_account");
  if (error) throw error;
}
