import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  resolve: {
    alias: {
      // Next reads this from tsconfig.json's `paths`; Vitest does not, so the
      // same shortcut is spelled out here. Without it every "@/lib/…" import
      // fails to resolve under test.
      "@": fileURLToPath(new URL("./", import.meta.url)),
    },
  },
  test: {
    // Pure functions only — arithmetic, parsing, date windows. No React, no
    // browser, no database, which is why this suite runs in milliseconds.
    // The end-to-end tests live in tests/ and are Playwright's.
    include: ["lib/**/*.test.ts"],
  },
});
