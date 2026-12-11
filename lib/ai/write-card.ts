import "server-only";

import { buildPrompt, joinParts, parseCard, SYSTEM_PROMPT, type CardText } from "@/lib/card";
import { MAX_TOKENS, MODEL } from "@/lib/ai/model";
import type { ProfileInput } from "@/lib/profile";

/**
 * The only place in this app that talks to a model.
 *
 * `server-only` makes the build fail if this module is ever pulled into a
 * client component. The key is read from OPENROUTER_API_KEY, which has no
 * NEXT_PUBLIC_ prefix and so is never written into the browser bundle.
 *
 * Only the six profile answers and the event name leave the app: no email,
 * no user id.
 */

const ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";
const TIMEOUT_MS = 30_000;

export const STAND_IN_MODEL = "stand-in/fixed-card";

export class ModelError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ModelError";
  }
}

/**
 * Without a key, in development only, a fixed card stands in so the flow can
 * be clicked through for free. In production the stand-in is off: a deployed
 * app that invents its own cards because a variable is missing would be a
 * failure nobody notices.
 */
function standingIn(): boolean {
  return process.env.NODE_ENV !== "production" && !process.env.OPENROUTER_API_KEY;
}

function standInCard(profile: ProfileInput): CardText {
  const plain = (text: string) => text.replace(/[.?]$/, "");
  return {
    body: joinParts({
      who: `No model was called. I build ${plain(profile.product)}.`,
      lookingFor: `I am looking for ${plain(profile.idealPartner)} as partners.`,
      offer: `I can offer ${plain(profile.offer)}.`,
    }),
    question: `${plain(profile.ask)}?`,
  };
}

type Completion = {
  choices?: { message?: { content?: string } }[];
  error?: { message?: string };
};

export async function writeCard(
  profile: ProfileInput,
  event: string,
): Promise<{ card: CardText; model: string }> {
  if (standingIn()) return { card: standInCard(profile), model: STAND_IN_MODEL };

  const key = process.env.OPENROUTER_API_KEY;
  if (!key) throw new ModelError("No model is configured on the server.");

  let response: Response;
  try {
    response = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        "X-Title": "Vouched Intro Card",
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: MAX_TOKENS,
        temperature: 0.7,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: buildPrompt(profile, event) },
        ],
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw new ModelError("The model did not answer in time. Try again in a moment.");
  }

  const body = (await response.json().catch(() => null)) as Completion | null;
  if (response.status === 429) {
    throw new ModelError("The model is busy right now. Try again in a moment.");
  }
  if (!response.ok) {
    // The provider's own text can be about billing or quotas, which is for
    // the operator, not the founder: it goes to the server log only.
    console.error(`OpenRouter ${response.status}: ${body?.error?.message ?? "no message"}`);
    throw new ModelError("The card could not be written right now. Try again later.");
  }

  const card = parseCard(body?.choices?.[0]?.message?.content ?? "");
  if (!card) {
    throw new ModelError("The model's answer was not a usable card. Try again.");
  }
  return { card, model: MODEL };
}
