/**
 *  .config/vitest/vitest.config.mts: ts-notes-smart-link-decorator
 *
 *  Settings of the tests and of the coverage report.
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #1 Enforce 100 % coverage thresholds in the Vitest configuration
 *  - #7 Use the ts-obsidian packages for settings, translations and logging
 *  - #11 Cover the suggester, the settings page and the alias replacement with tests
 *  - #13 Add a script that deploys the plugin to a vault
 *  - #14 Remove unused code and translate the German comments
 *  - #28 Add file headers and doc comments to all source files
 *  - #51 Upload the coverage to Codecov and show it as a badge
 *
 *  © 2025 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import   path           from "node:path";
import { defineConfig } from "vitest/config";

// The root of the project; all paths start there.
const projectRoot = path.resolve(import.meta.dirname, "../..");

// The tests run in a fixed order, in a DOM without a browser.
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
      // the CI uploads the lcov report
      reporter: ["text", "lcov"],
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
