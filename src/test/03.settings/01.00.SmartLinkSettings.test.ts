/**
 *  src/test/03.settings/01.00.SmartLinkSettings.test.ts: ts-notes-smart-link-decorator
 *
 *  The link types a new user starts with.
 *
 *//*
 *  Issues:
 *  - #11 Cover the suggester, the settings page and the alias replacement with tests
 *
 *  © 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import { DEFAULT_SETTINGS    } from "../../lib/settings/SmartLinkSettings";
import { hexToRgba,
         normalizeColorToHex } from "../../lib/utils/color";

describe("Running 03.settings/01.00.SmartLinkSettings.test.ts", () => {
  describe("Testing DEFAULT_SETTINGS", () => {
    test("has the link types person and location", () => {
      expect(DEFAULT_SETTINGS.mappings.map(({ prefix, emoji, linkType }) => [prefix, emoji, linkType]))
        .toEqual([["@", "🧑", "person"], [">", "📌", "location"]]);
    });

    test("is not marked as loaded", () => {
      expect(DEFAULT_SETTINGS.loaded).toBe(false);
    });

    test.each(DEFAULT_SETTINGS.mappings)("has colors the settings page can show for $linkType", ({ color, background, backgroundAlpha }) => {
      expect(normalizeColorToHex(color)).toBe(color);
      expect(hexToRgba(normalizeColorToHex(background), backgroundAlpha)).toBe(background);
    });
  });
});
