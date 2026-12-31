import   path           from "node:path";
import { defineConfig } from "vitest/config";

const projectRoot = path.resolve(import.meta.dirname, "../..");

export default defineConfig({
  test: {
    environment: "jsdom",
    globals: true,
    root: projectRoot,
    sequence: {
      // no random order
      shuffle: false,
      // run tests one after another, not in parallel
      concurrent: false,
    },
    // the only discovered file; it imports all tests in staged order
    include: ["src/test/00.00.sequence.of.test.ts"],
    /*
     *  the packages import "obsidian", which exists only inside the app: they
     *  are transformed by Vite, so that the alias below reaches them, too
     */
    server: { deps: { inline: [/ts-obsidian-/] } },
    coverage: {
      provider: "v8",
      reportsDirectory: path.resolve(projectRoot, "build/coverage"),
      // every file of the plugin, also those no test loads
      include: ["src/lib/**/*.ts"],
      thresholds: { lines: 100, statements: 100, functions: 100, branches: 100 }
    },
  },
  resolve: {
    alias: {
      // "obsidian" exists only inside the app
      obsidian: path.resolve(projectRoot, "src/test/__mocks__/obsidian.ts")
    },
  },
});
