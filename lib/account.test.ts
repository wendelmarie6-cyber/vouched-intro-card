import { describe, expect, it } from "vitest";
import { confirmsDeletion, DELETE_CONFIRMATION } from "@/lib/account";

describe("confirmsDeletion", () => {
  it("deletes only when the confirmation word is typed exactly", () => {
    expect(confirmsDeletion(DELETE_CONFIRMATION)).toBe(true);
    expect(confirmsDeletion(` ${DELETE_CONFIRMATION} `)).toBe(true);
  });

  it("refuses anything else", () => {
    expect(confirmsDeletion(null)).toBe(false);
    expect(confirmsDeletion("")).toBe(false);
    expect(confirmsDeletion("delete")).toBe(false);
    expect(confirmsDeletion("yes")).toBe(false);
  });
});
