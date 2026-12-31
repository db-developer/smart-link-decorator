/**
 *  src/test/04.css/01.00.values.test.ts: ts-notes-smart-link-decorator
 *
 *  Values of the settings are escaped or recognized before they become CSS.
 *
 *//*
 *  Issues:
 *  - #8 Attach the styles without style elements
 *
 *  © 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import { cssColor,
         cssString } from "../../lib/css/values";
import { invalid   } from "../helpers";

describe("Running 04.css/01.00.values.test.ts", () => {
  describe("Testing function cssString", () => {
    test.each([
      ["person", '"person"'],
      ["", '""'],
      ["my type [a] {b}; äöü 🧑", '"my type [a] {b}; äöü 🧑"'],
      ['a"b', '"a\\22 b"'],
      ["a\\b", '"a\\5c b"'],
      ["a\nb", '"a\\a b"'],
      ["a\u0000b", '"a\\fffd b"']
    ])("converts %j", (value, expected) => {
      expect(cssString(value)).toBe(expected);
    });

    test.each([null, undefined, 7])("throws a TypeError for %s", value => {
      expect(() => cssString(invalid<string>(value))).toThrow(TypeError);
    });
  });

  describe("Testing function cssColor", () => {
    test.each(["#abc", "#abcd", "#ffb347", "#FFB34780", "rgb(255,165,0)", "rgba(255,165,0,0.15)", "rgba( 255, 165, 0, 1 )", "rgba(1,2,3,.5)", "yellow"])(
      "accepts %s", value => {
        expect(cssColor(value)).toBe(value);
      });

    test.each(["", "#ab", "#abcde", "#ggg", "red; color: blue", "red blue", "rgb(1,2)", "rgba(1,2,3,0.5); color: red", "#fff } body { display: none", "url(x)", null, undefined, 7])(
      "rejects %s", value => {
        expect(cssColor(value)).toBeNull();
      });
  });
});
