"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { confirmsDeletion } from "@/lib/account";
import { ModelError, writeCard } from "@/lib/ai/write-card";
import {
  attemptAllowed,
  cardDraftFromForm,
  DUPLICATE_EVENT_MESSAGE,
  joinParts,
  limitMessage,
  validateCard,
  validateEvent,
  type CardText,
} from "@/lib/card";
import * as db from "@/lib/db";
import { missingAnswers, profileFromForm, validateProfile, type ProfileErrors } from "@/lib/profile";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/supabase/require-user";

/**
 * Everything the browser may change.
 *
 * A server action is its own entry point: anyone can POST to it without
 * loading the page that shows the form. So every action starts with
 * requireUser(), and ownership of rows is left to the policies in Postgres.
 */

/**
 * `values` hands the submitted text back on an error: React resets a form
 * after its action, and the fields would otherwise show the old text again.
 */
export type FormState = { error?: string; fieldErrors?: Record<string, string>; values?: Record<string, string> };

export async function saveProfileAction(_prev: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const profile = profileFromForm(form);
  const fieldErrors: ProfileErrors = validateProfile(profile);
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };

  await db.saveProfile(user.id, profile);
  revalidatePath("/profile");
  redirect("/cards");
}

/**
 * Profile check, hourly limit, model call: shared by a new card and by
 * writing an existing card again, so both follow the same rules.
 */
async function writeFromProfile(event: string): Promise<{ card: CardText; model: string } | { error: string }> {
  const profile = await db.getProfile();
  if (!profile) return { error: "Fill in your profile first." };
  // The same rule as saving the profile, so a profile from before a new
  // field existed cannot produce a card without it.
  const missing = missingAnswers(profile);
  if (missing.length > 0) {
    return { error: `Complete your profile first (Profile page): ${missing.join(", ")}.` };
  }

  // Recorded before the model is called, so a failed call counts too.
  if (!attemptAllowed(await db.recordGenerationAttempt())) {
    return { error: limitMessage() };
  }

  try {
    return await writeCard(profile, event);
  } catch (error) {
    if (error instanceof ModelError) return { error: error.message };
    throw error;
  }
}

/** A new card for one event. */
export async function generateCardAction(_prev: FormState, form: FormData): Promise<FormState> {
  await requireUser();
  const { event } = cardDraftFromForm(form);
  const values = { event };
  const eventError = validateEvent(event);
  if (eventError) return { fieldErrors: { event: eventError }, values };
  // Checked before the model is called, so a duplicate costs no attempt.
  const duplicate = { fieldErrors: { event: DUPLICATE_EVENT_MESSAGE }, values };
  if (await db.hasCardForEvent(event)) return duplicate;

  const written = await writeFromProfile(event);
  if ("error" in written) return { ...written, values };
  let id: string;
  try {
    id = await db.insertCard(event, written.card, written.model);
  } catch (error) {
    // Two submits at once: the unique index refused the second.
    if (error instanceof db.DuplicateEventError) return duplicate;
    throw error;
  }

  revalidatePath("/cards");
  redirect(`/cards/${id}`);
}

/** The model writes this event's card again; the new card replaces the old. */
export async function rewriteCardAction(id: string): Promise<FormState> {
  await requireUser();
  const card = await db.getCard(id);
  if (!card) return { error: "This card no longer exists." };

  const written = await writeFromProfile(card.event);
  if ("error" in written) return written;
  const newId = await db.replaceCard(card.id, written.card, written.model);
  if (!newId) return { error: "This card no longer exists." };

  revalidatePath("/cards");
  redirect(`/cards/${newId}`);
}

export async function updateCardAction(
  id: string,
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  await requireUser();
  const { event, draft } = cardDraftFromForm(form);
  const values = { event, ...draft };
  const fieldErrors = validateCard(event, draft);
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors, values };
  const duplicate = { fieldErrors: { event: DUPLICATE_EVENT_MESSAGE }, values };
  if (await db.hasCardForEvent(event, id)) return duplicate;

  let updated: boolean;
  try {
    updated = await db.updateCard(id, event, { body: joinParts(draft), question: draft.question });
  } catch (error) {
    if (error instanceof db.DuplicateEventError) return duplicate;
    throw error;
  }
  if (!updated) return { error: "This card no longer exists." };
  revalidatePath("/cards");
  redirect(`/cards/${id}`);
}

export async function deleteCardAction(id: string): Promise<void> {
  await requireUser();
  await db.deleteCard(id);
  revalidatePath("/cards");
  redirect("/cards");
}

export async function deleteMyDataAction(_prev: FormState, form: FormData): Promise<FormState> {
  await requireUser();
  if (!confirmsDeletion(form.get("confirm"))) {
    return { error: "Type DELETE in capitals to confirm." };
  }

  try {
    await db.deleteMyAccount();
  } catch (error) {
    // The function runs in one transaction: on failure nothing was removed.
    console.error("delete_my_account failed", error);
    return { error: "Your data could not be deleted. Nothing was removed. Try again." };
  }

  // The account is gone; clear this browser's session cookie without asking
  // the auth server, which no longer knows the user.
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });

  redirect("/?deleted=1");
}
