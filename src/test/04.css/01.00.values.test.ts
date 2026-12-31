/**
 *  src/test/04.css/01.00.values.test.ts: ts-notes-smart-link-decorator
 *
 *  Values of the settings are escaped or recognized before they become CSS.
 *
 *//*
 *  Issues:
 *  - #7 Use the ts-obsidian packages for settings, translations and logging
 *  - #8 Attach the styles without style elements
 *
 *  © 2025 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import      { cssColor,
              cssString } from "../../lib/css/values";
import type { Color     } from "../../lib/settings/color";
import      { invalid   } from "../helpers";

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
    test.each<[Color, number, string]>([
      ["#ffb347", 100, "#ffb347"],
      ["#ffa500", 15, "#ffa50026"],
      ["#ffa500", 0, "#ffa50000"],
      ["color-red", 100, "var(--color-red)"],
      ["color-red", 15, "color-mix(in srgb, var(--color-red) 15%, transparent)"]
    ])("combines %s with an opacity of %d %%", (color, opacity, expected) => {
      expect(cssColor(color, opacity)).toBe(expected);
    });

    test.each([null, undefined, -1, 101, 0.5, "15"])("takes the opacity %s as 100 %%", opacity => {
      expect(cssColor("#ffb347", invalid<number>(opacity))).toBe("#ffb347");
      expect(cssColor("color-red", invalid<number>(opacity))).toBe("var(--color-red)");
    });

    test.each(["", "yellow", "#abc", "rgb(1,2,3)", "red; color: blue", "#ffffff } body { display: none", "url(x)", null, undefined, 7])("rejects %s", value => {
      expect(cssColor(invalid<Color>(value), 100)).toBeNull();
    });
  });
});
