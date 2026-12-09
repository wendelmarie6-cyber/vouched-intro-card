/**
 * "Delete my data" removes every row and the sign-in account, and cannot be
 * undone. It runs only when the person typed this word.
 */
export const DELETE_CONFIRMATION = "DELETE";

export function confirmsDeletion(typed: FormDataEntryValue | null): boolean {
  return typeof typed === "string" && typed.trim() === DELETE_CONFIRMATION;
}
