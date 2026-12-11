"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { confirmsDeletion } from "@/lib/account";
import { isUuid } from "@/lib/access";
import { ModelError, writeCard } from "@/lib/ai/write-card";
import { attemptAllowed, limitMessage, validateCardEdit, type CardErrors } from "@/lib/card";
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

export type FormState = { error?: string; fieldErrors?: Record<string, string> };

export async function saveProfileAction(_prev: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const profile = profileFromForm(form);
  const fieldErrors: ProfileErrors = validateProfile(profile);
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };

  await db.saveProfile(user.id, profile);
  revalidatePath("/profile");
  redirect("/cards");
}

export async function generateCardAction(): Promise<FormState> {
  await requireUser();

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
    const { card, model } = await writeCard(profile);
    await db.insertCard(card, model);
  } catch (error) {
    if (error instanceof ModelError) return { error: error.message };
    throw error;
  }

  // The new card is the newest, so /cards shows it at the top.
  revalidatePath("/cards");
  redirect("/cards");
}

export async function updateCardAction(
  id: string,
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  await requireUser();
  if (!isUuid(id)) return { error: "This card does not exist." };

  const card = {
    body: String(form.get("body") ?? "").trim(),
    question: String(form.get("question") ?? "").trim(),
  };
  const fieldErrors: CardErrors = validateCardEdit(card);
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };

  if (!(await db.updateCard(id, card))) {
    return { error: "This card no longer exists." };
  }
  revalidatePath("/cards");
  redirect(`/cards/${id}`);
}

export async function deleteCardAction(id: string): Promise<void> {
  await requireUser();
  if (isUuid(id)) await db.deleteCard(id);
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
