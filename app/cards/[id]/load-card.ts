import "server-only";

import { notFound } from "next/navigation";
import { getCard, type IntroCard } from "@/lib/db";
import { requireUser } from "@/lib/supabase/require-user";

/**
 * The signed-in founder's card for a /cards/[id] page. Someone else's card
 * and a card that does not exist look the same: the policy returns no row,
 * and the page says Not found.
 */
export async function loadOwnCard(params: Promise<{ id: string }>): Promise<IntroCard> {
  const [, { id }] = await Promise.all([requireUser(), params]);
  const card = await getCard(id);
  if (!card) notFound();
  return card;
}
