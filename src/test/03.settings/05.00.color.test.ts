/**
 *  src/test/03.settings/05.00.color.test.ts: ts-notes-smart-link-decorator
 *
 *  Colors and opacities as the settings store them.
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
import { COLORNAMES,
         isColorName,
         isOpacity,
         parseColor,
         toColor,
         toHexByte,
         toHexColor } from "../../lib/settings/color";
import { invalid    } from "../helpers";

// Values that are no color.
const NOCOLORS = [null, undefined, 7, {}, "color-black", "red; color: blue", "#abc", "#12345", "#gggggg", "rgb(1, 2, 3)"];

describe("Running 03.settings/05.00.color.test.ts", () => {
  describe("Testing function isColorName", () => {
    test.each(COLORNAMES)("accepts %s", name => { expect(isColorName(name)).toBe(true); });
    test.each(["", "#aabbcc", ...NOCOLORS])("rejects %j", value => { expect(isColorName(value)).toBe(false); });
  });

  describe("Testing function toHexColor", () => {
    test("converts a hash value to lower case", () => { expect(toHexColor("#FFB347")).toBe("#ffb347"); });
    test.each(["", "color-red", ...NOCOLORS])("rejects %j", value => { expect(toHexColor(value)).toBeNull(); });
  });

  describe("Testing function toColor", () => {
    test.each([["", ""], ["color-red", "color-red"], ["#FFB347", "#ffb347"]])("recognizes %j", (value, expected) => {
      expect(toColor(value)).toBe(expected);
    });
    test.each(NOCOLORS)("rejects %j", value => { expect(toColor(value)).toBeNull(); });
  });

  describe("Testing function isOpacity", () => {
    test.each([0, 15, 100])("accepts %d", value => { expect(isOpacity(value)).toBe(true); });
    test.each([-1, 101, 0.15, NaN, Infinity, "15", null, undefined])("rejects %s", value => { expect(isOpacity(value)).toBe(false); });
  });

  describe("Testing function toHexByte", () => {
    test.each([[0, "00"], [15, "0f"], [255, "ff"]])("converts %d", (value, expected) => { expect(toHexByte(value)).toBe(expected); });
    test.each([null, undefined, "1"])("throws a TypeError for %s", value => { expect(() => toHexByte(invalid<number>(value))).toThrow(TypeError); });
    test.each([-1, 256, 1.5, NaN])("throws a RangeError for %d", value => { expect(() => toHexByte(value)).toThrow(RangeError); });
  });

  describe("Testing function parseColor", () => {
    test.each([
      ["#FFB347", "#ffb347", 100],
      ["#fb3", "#ffbb33", 100],
      ["#fb38", "#ffbb33", 53],
      ["#ffb34780", "#ffb347", 50],
      ["rgb(255, 165, 0)", "#ffa500", 100],
      ["rgba(255,165,0,0.15)", "#ffa500", 15],
      ["rgba( 1 , 2 , 3 , .5 )", "#010203", 50],
      ["rgba(1, 2, 3, 0)", "#010203", 0],
      ["rgba(1, 2, 3, 7)", "#010203", 100],
      [" #ffb347 ", "#ffb347", 100]
    ])("separates %j into color and opacity", (value, color, opacity) => {
      expect(parseColor(value)).toEqual({ color, opacity });
    });

    test.each([null, undefined, 7, {}, "", "yellow", "color-red", "#ab", "#abcde", "#ggg", "rgb(256, 0, 0)", "rgb(1, 2)", "oklch(0.6 0.1 20)"])("rejects %j", value => {
      expect(parseColor(value)).toBeNull();
    });
  });
});
