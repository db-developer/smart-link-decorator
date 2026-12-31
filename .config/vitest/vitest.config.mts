import   path           from "path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    globals: true,

    // root of the project, two levels above .config/vitest
    root: path.resolve(import.meta.dirname, "../.."),
    sequence: {
      shuffle: false,     // no random order
      concurrent: false,  // run tests one after another, not in parallel
    },

    // only tests in src/test/
    include: ["src/test/**/*.test.ts"],
    coverage: { reportsDirectory: path.resolve(import.meta.dirname, "../../build/coverage") },
  },
});