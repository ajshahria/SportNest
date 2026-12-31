import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globalSetup: "./tests/global-setup.js",
    // The test files share one database, so they take turns.
    fileParallelism: false,
    // Hashing passwords is slow by design, more so on a busy machine.
    testTimeout: 20_000,
    hookTimeout: 60_000,
  },
});
