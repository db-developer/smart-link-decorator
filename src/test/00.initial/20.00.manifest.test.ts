/**
 *  src/test/00.initial/20.00.manifest.test.ts: ts-notes-smart-link-decorator
 *
 *  The version is the same in all files, and the manifest follows the rules of the community directory.
 *
 *//*
 *  Issues:
 *  - #6 Correct author and authorUrl in the manifest
 *  - #9 Add workflows for checks and releases
 *
 *  © 2025 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import   manifest      from "../../../manifest.json";
import   packageJson   from "../../../package.json";
import   versions      from "../../../versions.json";

describe("Running 00.initial/20.00.manifest.test.ts", () => {
  describe("Testing manifest.json", () => {
    it("has the version of package.json", () => {
      expect(manifest.version).toBe(packageJson.version);
    });

    it("has its version and minimum app version in versions.json", () => {
      expect(new Map(Object.entries(versions)).get(manifest.version)).toBe(manifest.minAppVersion);
    });

    it("has an id of lowercase letters and hyphens, without 'obsidian' and without 'plugin' at the end", () => {
      expect(manifest.id).toMatch(/^[a-z]+(-[a-z]+)*$/);
      expect(manifest.id).not.toMatch(/obsidian|plugin$/);
    });

    it("has a name without 'Obsidian' and 'Plugin'", () => {
      expect(manifest.name).not.toMatch(/obsidian|plugin/i);
    });

    it("has a description of at most 250 characters that ends with a period", () => {
      expect(manifest.description.length).toBeLessThanOrEqual(250);
      expect(manifest.description).toMatch(/\.$/);
    });

    it("names the author of package.json, without an email address", () => {
      expect(manifest.author).toBe("db-developer");
      expect(packageJson.author).toBe(manifest.author);
    });

    it("links to the profile of the author on GitHub", () => {
      expect(manifest.authorUrl).toBe(`https://github.com/${manifest.author}`);
    });
  });
});
