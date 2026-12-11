/**
 * Which model writes the cards, and the most it may write. One place, so a
 * change is one visible line in a diff.
 *
 * `anthropic/claude-haiku-4.5` is on the course key's model list and writes
 * plain, modest English, which is the tone a Vouched room expects.
 */
export const MODEL = "anthropic/claude-haiku-4.5";

/** The three parts (one sentence each) and the question fit in well under this. */
export const MAX_TOKENS = 400;
