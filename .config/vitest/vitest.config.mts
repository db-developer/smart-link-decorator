import   path           from "path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    globals: true,

    // Projektroot zwei Ebenen über .config/vitest
    root: path.resolve(import.meta.dirname, "../.."),
    sequence: {
      shuffle: false,     // keine Zufallsreihenfolge
      concurrent: false,  // Tests NICHT parallel, sondern nacheinander
    },

    // nur Tests innerhalb von src/test/
    include: ["src/test/**/*.test.ts"],
    coverage: { reportsDirectory: path.resolve(import.meta.dirname, "../../build/coverage") },
  },
});