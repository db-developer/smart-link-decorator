/**
 *  src/test/03.settings/01.00.SmartLinkSettings.test.ts: ts-notes-smart-link-decorator
 *
 *  The link types a new user starts with.
 *
 *//*
 *  Issues:
 *  - #7 Use the ts-obsidian packages for settings, translations and logging
 *  - #11 Cover the suggester, the settings page and the alias replacement with tests
 *
 *  © 2025 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import { createDefaultSettings,
         createMapping } from "../../lib/settings/SmartLinkSettings";
import { toAliasMinLength,
         toMappings    } from "../../lib/settings/convert";

describe("Running 03.settings/01.00.SmartLinkSettings.test.ts", () => {
  describe("Testing function createMapping", () => {
    test("returns an empty link type with opaque colors", () => {
      expect(createMapping()).toEqual({ prefix: "", emoji: "", linkType: "", color: "", colorOpacity: 100, background: "", backgroundOpacity: 100, underline: false });
    });

    test("takes over the given fields", () => {
      expect(createMapping({ prefix: "#", underline: true })).toEqual({ ...createMapping(), prefix: "#", underline: true });
    });
  });

  describe("Testing function createDefaultSettings", () => {
    test("has the link types person and location", () => {
      expect(createDefaultSettings().mappings.map(({ prefix, emoji, linkType }) => [prefix, emoji, linkType]))
        .toEqual([["@", "🧑", "person"], [">", "📌", "location"]]);
    });

    test("suggests aliases from the second character on", () => {
      expect(createDefaultSettings().aliasMinLength).toBe(2);
    });

    test("has settings that need no conversion", () => {
      const { mappings, aliasMinLength } = createDefaultSettings();
      expect(toMappings(mappings)).toEqual(mappings);
      expect(toAliasMinLength(aliasMinLength)).toBe(aliasMinLength);
    });

    test("returns new objects with every call", () => {
      const first = createDefaultSettings(), second = createDefaultSettings();
      expect(first.mappings).not.toBe(second.mappings);
      expect(first.mappings[0]).not.toBe(second.mappings[0]);
    });
  });
});
