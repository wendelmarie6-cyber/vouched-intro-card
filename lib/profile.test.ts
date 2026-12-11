import { describe, expect, it } from "vitest";
import { FIELD_LIMITS, missingAnswers, profileFromForm, validateProfile, type ProfileInput } from "@/lib/profile";

const valid: ProfileInput = {
  stage: "seed",
  product: "Scheduling software for physiotherapy practices",
  idealPartner: "Practice-management software vendors",
  wantToMeet: "Heads of partnerships at health-software companies",
  ask: "Who has built a referral deal with a practice-software vendor?",
  offer: "Intros to physiotherapy practice owners in Bavaria",
};

describe("validateProfile", () => {
  it("accepts a complete profile", () => {
    expect(validateProfile(valid)).toEqual({});
  });

  it("requires every field", () => {
    const errors = validateProfile({ ...valid, product: "  ", ask: "", offer: " " });
    expect(Object.keys(errors).sort()).toEqual(["ask", "offer", "product"]);
  });

  it("rejects a stage that is not on the list", () => {
    expect(validateProfile({ ...valid, stage: "unicorn" as ProfileInput["stage"] })).toHaveProperty("stage");
  });

  it("rejects text longer than its limit", () => {
    const tooLong = "x".repeat(FIELD_LIMITS.ask + 1);
    expect(validateProfile({ ...valid, ask: tooLong })).toHaveProperty("ask");
  });
});

describe("profileFromForm", () => {
  it("trims what was typed and reads every field", () => {
    const form = new FormData();
    form.set("stage", "pre-seed");
    form.set("product", "  A product  ");
    form.set("idealPartner", "Agencies");
    form.set("wantToMeet", "Agency owners");
    form.set("ask", "Who refers work?");
    form.set("offer", "  Two beta places  ");
    expect(profileFromForm(form)).toEqual({
      stage: "pre-seed",
      product: "A product",
      idealPartner: "Agencies",
      wantToMeet: "Agency owners",
      ask: "Who refers work?",
      offer: "Two beta places",
    });
  });
});

describe("missingAnswers", () => {
  it("names what an older profile still needs, by its label", () => {
    expect(missingAnswers({ ...valid, offer: "" })).toEqual(["What you can offer the room"]);
    expect(missingAnswers(valid)).toEqual([]);
  });
});
