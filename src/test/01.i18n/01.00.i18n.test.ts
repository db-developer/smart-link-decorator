/**
 *  src/test/01.i18n/01.00.i18n.test.ts: ts-notes-smart-link-decorator
 *
 *  Texts in English and German.
 *
 *//*
 *  Issues:
 *  - #7 Use the ts-obsidian packages for settings, translations and logging
 *
 *  © 2025 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import { I18N,
         RESOURCES       } from "../../lib/i18n";
import { ALIASMINLENGTHS } from "../../lib/settings/SmartLinkSettings";
import { COLORNAMES      } from "../../lib/settings/color";
import { setLanguage     } from "../__mocks__/obsidian";

describe("Running 01.i18n/01.00.i18n.test.ts", () => {
  describe("Testing the languages", () => {
    test("offers English and German", () => { expect(Object.keys(RESOURCES)).toEqual(["en", "de"]); });

    test.each(Object.entries(RESOURCES))("has no empty text in '%s'", (_language, texts) => {
      expect(Object.values(texts).filter(text => text.trim() === "")).toEqual([]);
    });

    test.each(Object.entries(RESOURCES))("names every color, and no two alike, in '%s'", (_language, texts) => {
      const names = COLORNAMES.map(name => texts[`color.${name}`]);
      expect(names.every(name => /^\S+: \S+$/.test(name))).toBe(true);
      expect(new Set(names).size).toBe(COLORNAMES.length);
    });

    test.each(Object.entries(RESOURCES))("names every number of characters in '%s'", (_language, texts) => {
      expect(ALIASMINLENGTHS.map(length => Number.parseInt(texts[`suggestions.aliases.${length}`] ?? "", 10))).toEqual([1, 2, 3, 4, 5]);
    });

    test("has the same keys in both languages", () => {
      expect(Object.keys(RESOURCES["de"] ?? {}).sort()).toEqual(Object.keys(RESOURCES["en"] ?? {}).sort());
    });
  });

  describe("Testing the language of Obsidian", () => {
    afterEach(() => { setLanguage(); });

    test.each([
      ["en",    "Remove"],
      ["de",    "Entfernen"],
      ["de-AT", "Entfernen"],
      ["fr",    "Remove"]
    ])("follows '%s'", (language, expected) => {
      setLanguage(language);
      expect(I18N("button.remove")).toBe(expected);
    });
  });
});
