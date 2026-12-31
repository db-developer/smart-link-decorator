/**
 *  src/test/03.settings/15.00.convert.test.ts: ts-notes-smart-link-decorator
 *
 *  Reads saved link types, also those of version 1.1.1 and those that were
 *  changed by hand.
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
import { createDefaultSettings,
         createMapping } from "../../lib/settings/SmartLinkSettings";
import { toAliasMinLength,
         toMappings    } from "../../lib/settings/convert";

// What version 1.1.1 saves for a new vault.
const OLDDEFAULTS = [
  { prefix: "@", emoji: "🧑", linkType: "person",   color: "#ffb347", background: "rgba(255,165,0,0.15)",  backgroundAlpha: 0.15, underline: false },
  { prefix: ">", emoji: "📌", linkType: "location", color: "#4fc3f7", background: "rgba(79,195,247,0.15)", backgroundAlpha: 0.15, underline: false }
];

describe("Running 03.settings/15.00.convert.test.ts", () => {
  describe("Testing function toMappings", () => {
    test("converts the default settings of version 1.1.1 into those of today", () => {
      expect(toMappings(OLDDEFAULTS)).toEqual(createDefaultSettings().mappings);
    });

    test("keeps a new link type of version 1.1.1 opaque, as it was displayed", () => {
      expect(toMappings([{ prefix: "#", emoji: "🏷️", linkType: "topic", color: "#000000", background: "#ffffff", backgroundAlpha: 0.15, underline: true }]))
        .toEqual([createMapping({ prefix: "#", emoji: "🏷️", linkType: "topic", color: "#000000", background: "#ffffff", underline: true })]);
    });

    test("drops the values of older versions that have no effect", () => {
      expect(toMappings([{ ...OLDDEFAULTS[0], fontSize: "14px", padding: "2px" }])).toEqual(createDefaultSettings().mappings.slice(0, 1));
    });

    test("keeps the settings of today", () => {
      const mappings = [
        createMapping({ prefix: "#", emoji: "🏷️", linkType: "topic", color: "text-accent", colorOpacity: 40, background: "#aabbcc", backgroundOpacity: 0 }),
        createMapping({ prefix: "!", emoji: "🔥", linkType: "hot" })
      ];
      expect(toMappings(mappings)).toEqual(mappings);
    });

    test("keeps the order and an incomplete link type", () => {
      expect(toMappings([createMapping(), OLDDEFAULTS[0]]).map(({ linkType }) => linkType)).toEqual(["", "person"]);
    });

    test("replaces values of a wrong type by empty ones", () => {
      expect(toMappings([{ prefix: 1, emoji: null, linkType: {}, color: "yellow", colorOpacity: "a", background: 7, backgroundOpacity: 101, underline: "yes" }, {}]))
        .toEqual([createMapping(), createMapping()]);
    });

    test("leaves out entries that are no link types", () => {
      expect(toMappings([null, undefined, 7, "a", OLDDEFAULTS[0]])).toHaveLength(1);
    });

    test.each([null, undefined, 7, "a", {}])("returns no link types for %j", value => {
      expect(toMappings(value)).toEqual([]);
    });
  });

  describe("Testing function toAliasMinLength", () => {
    test.each([1, 2, 3, 4, 5])("keeps %i", value => {
      expect(toAliasMinLength(value)).toBe(value);
    });

    test.each([null, undefined, 0, -1, 6, 1.5, NaN, Infinity, "3", "a", "", true, {}, [3]])("returns the default for %j", value => {
      expect(toAliasMinLength(value)).toBe(2);
    });
  });
});
