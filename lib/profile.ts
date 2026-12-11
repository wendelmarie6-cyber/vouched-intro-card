/**
 * The founder profile: six short answers the intro card is written from.
 * Limits here match the check constraints in the migration, so the form,
 * the server action and the database refuse the same input.
 */

export const STAGES = [
  { value: "pre-seed", label: "Pre-seed (no revenue yet)" },
  { value: "seed", label: "Seed" },
  { value: "series-a", label: "Series A" },
  { value: "later", label: "Later" },
] as const;

export type Stage = (typeof STAGES)[number]["value"];

export type ProfileInput = {
  stage: Stage;
  product: string;
  idealPartner: string;
  wantToMeet: string;
  ask: string;
  offer: string;
};

type TextField = Exclude<keyof ProfileInput, "stage">;

export const FIELD_LIMITS: Record<TextField, number> = {
  product: 160,
  idealPartner: 160,
  wantToMeet: 160,
  ask: 200,
  offer: 160,
};

export const FIELD_LABELS: Record<keyof ProfileInput, string> = {
  stage: "Stage",
  product: "Your product in one line",
  idealPartner: "Your ideal partner type",
  wantToMeet: "Who you want to meet",
  ask: "Your one ask",
  offer: "What you can offer the room",
};

export type ProfileErrors = Partial<Record<keyof ProfileInput, string>>;

export function isStage(value: unknown): value is Stage {
  return STAGES.some((stage) => stage.value === value);
}

export function validateProfile(input: ProfileInput): ProfileErrors {
  const errors: ProfileErrors = {};
  if (!isStage(input.stage)) errors.stage = "Choose a stage from the list.";

  for (const field of Object.keys(FIELD_LIMITS) as TextField[]) {
    const value = input[field].trim();
    if (!value) errors[field] = "Required.";
    else if (value.length > FIELD_LIMITS[field]) {
      errors[field] = `At most ${FIELD_LIMITS[field]} characters.`;
    }
  }
  return errors;
}

/** The labels of the answers a saved profile still lacks or has wrong. */
export function missingAnswers(profile: ProfileInput): string[] {
  return (Object.keys(validateProfile(profile)) as (keyof ProfileInput)[]).map(
    (field) => FIELD_LABELS[field],
  );
}

export function profileFromForm(form: FormData): ProfileInput {
  const text = (name: string) => String(form.get(name) ?? "").trim();
  return {
    stage: text("stage") as Stage,
    product: text("product"),
    idealPartner: text("idealPartner"),
    wantToMeet: text("wantToMeet"),
    ask: text("ask"),
    offer: text("offer"),
  };
}
