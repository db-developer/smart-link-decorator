/**
 *  src/test/03.settings/20.00.check.test.ts: ts-notes-smart-link-decorator
 *
 *  A link type is checked before it is saved.
 *
 *//*
 *  Issues:
 *  - #7 Use the ts-obsidian packages for settings, translations and logging
 *  - #28 Add file headers and doc comments to all source files
 *
 *  © 2025 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import      { checkMapping  } from "../../lib/settings/check";
import      { createMapping } from "../../lib/settings/SmartLinkSettings";
import type { PrefixMapping } from "../../lib/types/PrefixMapping";
import      { invalid       } from "../helpers";

/**
 *  Checks a link type that is valid except for the given fields.
 *
 *  @param fields - The fields that differ from the valid link type.
 *  @param others - The prefixes of all other link types.
 *
 *  @returns The problems, by field.
 *
 *  @issues #7
 */
const check = (fields: Partial<PrefixMapping>, others: string[] = []): ReturnType<typeof checkMapping> =>
  checkMapping(createMapping({ prefix: "#", emoji: "🏷️", linkType: "topic", ...fields }), others);

describe("Running 03.settings/20.00.check.test.ts", () => {
  describe("Testing function checkMapping", () => {
    test("accepts a link type with prefix, emoji and name", () => { expect(check({}, ["@", ">"])).toEqual({}); });

    test.each(["@", ">", "ä", "7", "\"", "\\"])("accepts the prefix %s", prefix => { expect(check({ prefix })).toEqual({}); });

    test.each(["", "xx", "🧑", " ", "\t", "\u00a0", "\u0000", "[", "]", "|"])("reports the prefix %j", prefix => {
      expect(check({ prefix })).toEqual({ prefix: "problem.prefix.character" });
    });

    test("reports a prefix that another link type has", () => {
      expect(check({}, ["@", "#"])).toEqual({ prefix: "problem.prefix.duplicate" });
    });

    test.each(["", " "])("reports the emoji %j and the name %j", value => {
      expect(check({ emoji: value, linkType: value })).toEqual({ emoji: "problem.emoji", linkType: "problem.name" });
    });

    test("reports every problem of an empty link type", () => {
      expect(checkMapping(createMapping(), [])).toEqual({ prefix: "problem.prefix.character", emoji: "problem.emoji", linkType: "problem.name" });
    });

    test.each([null, undefined])("throws a TypeError if a parameter is %s", value => {
      expect(() => checkMapping(invalid<PrefixMapping>(value), [])).toThrow(TypeError);
      expect(() => checkMapping(createMapping(), invalid<string[]>(value))).toThrow(TypeError);
    });
  });
});
