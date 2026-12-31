import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globalSetup: "./tests/global-setup.js",
    // The test files share one database, so they take turns.
    fileParallelism: false,
    hookTimeout: 60_000,
  },
});
