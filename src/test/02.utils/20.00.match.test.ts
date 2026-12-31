/**
 *  src/test/02.utils/20.00.match.test.ts: ts-notes-smart-link-decorator
 *
 *  An empty prefix or emoji matches nothing.
 *
 *//*
 *  Issues:
 *  - #2 A link type without a prefix inserts its emoji again and again
 *  - #41 Links with brackets or a second "|" in the alias are not styled in Live Preview
 *
 *  © 2025 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import { startsWithMark,
         toVisibleText } from "../../lib/utils/match";
import { invalid       } from "../helpers";

describe("Running 02.utils/20.00.match.test.ts", () => {
  describe("Testing function startsWithMark", () => {
    test.each([
      ["@Anna", "@"],
      ["@", "@"],
      ["👨‍👩‍👧Anna", "👨‍👩‍👧"]
    ])("finds the mark at the beginning of %j", (alias, mark) => {
      expect(startsWithMark(alias, mark)).toBe(true);
    });

    test.each([
      ["Anna", "@"],
      ["Anna@home", "@"],
      [" @Anna", "@"],
      ["", "@"]
    ])("finds nothing in %j", (alias, mark) => {
      expect(startsWithMark(alias, mark)).toBe(false);
    });

    test.each(["", null, undefined])("the mark %j matches nothing", mark => {
      expect(startsWithMark("undefined null", invalid<string>(mark))).toBe(false);
      expect(startsWithMark("", invalid<string>(mark))).toBe(false);
    });

    test.each([null, undefined])("the alias %j matches nothing", alias => {
      expect(startsWithMark(invalid<string>(alias), "@")).toBe(false);
    });
  });

  describe("Testing function toVisibleText", () => {
    test.each([
      ["🧑 Anna", "🧑 Anna"],
      ["  🧑 Anna ", "🧑 Anna"],
      ["\u200B🧑 Anna", "🧑 Anna"],
      [" \u200B 🧑\u200B Anna", "🧑 Anna"],
      ["👨‍👩‍👧 Anna", "👨‍👩‍👧 Anna"],
      [" \u200B", ""],
      ["", ""]
    ])("returns what can be seen of %j", (text, expected) => {
      expect(toVisibleText(text)).toBe(expected);
    });

    test.each([null, undefined])("returns an empty string for %j", text => {
      expect(toVisibleText(invalid<string>(text))).toBe("");
    });
  });
});
