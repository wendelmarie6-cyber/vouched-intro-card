import { describe, expect, it } from "vitest";
import { isPublicPath, isUuid, safeNext } from "@/lib/access";

describe("isPublicPath", () => {
  it("lets signed-out visitors see the landing page", () => {
    expect(isPublicPath("/")).toBe(true);
  });

  it("lets signed-out visitors reach every auth page", () => {
    for (const path of ["/auth/login", "/auth/sign-up", "/auth/confirm", "/auth/error"]) {
      expect(isPublicPath(path)).toBe(true);
    }
  });

  it("keeps every app page behind sign-in", () => {
    for (const path of ["/cards", "/cards/abc", "/cards/abc/edit", "/profile", "/account"]) {
      expect(isPublicPath(path)).toBe(false);
    }
  });

  it("does not treat a lookalike prefix as the auth section", () => {
    expect(isPublicPath("/authors")).toBe(false);
    expect(isPublicPath("/auth-admin")).toBe(false);
  });

  it("does not treat a path that merely starts with / as the landing page", () => {
    expect(isPublicPath("//cards")).toBe(false);
    expect(isPublicPath("")).toBe(false);
  });
});

describe("safeNext", () => {
  it("allows the pages a confirmation link may lead to", () => {
    expect(safeNext("/cards")).toBe("/cards");
    expect(safeNext("/profile")).toBe("/profile");
  });

  it("falls back to /cards for anything else", () => {
    expect(safeNext(null)).toBe("/cards");
    expect(safeNext("//evil.example")).toBe("/cards");
    expect(safeNext("https://evil.example/cards")).toBe("/cards");
    expect(safeNext("/account")).toBe("/cards");
  });
});

describe("isUuid", () => {
  it("accepts a card id and refuses anything else before it reaches Postgres", () => {
    expect(isUuid("3f1c2a4e-9b7d-4c8e-a1f2-0d9e8c7b6a51")).toBe(true);
    expect(isUuid("1")).toBe(false);
    expect(isUuid("3f1c2a4e-9b7d-4c8e-a1f2-0d9e8c7b6a51; drop table")).toBe(false);
    // A server action's argument comes from the client and may not be text.
    expect(isUuid(["3f1c2a4e-9b7d-4c8e-a1f2-0d9e8c7b6a51"] as unknown as string)).toBe(false);
  });
});
