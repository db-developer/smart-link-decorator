/**
 *  src/lib/css/values.ts: ts-notes-smart-link-decorator
 *
 *  Checks and converts the values of the settings before they become CSS. A value
 *  that is not recognized is rejected, so that no value can break out of a rule.
 *
 *  @module ts-notes-smart-link-decorator/css/values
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
// Every character that has a meaning in a CSS string, or cannot stand in it.
// eslint-disable-next-line no-control-regex -- control characters are what has to be found
const NEEDSESCAPE    = /["\\\u0000-\u001f\u007f]/g;
// The null character, which needs a replacement.
const NULLCHARACTER  = "\u0000";
/*
 *  Code point of the character that stands for one that cannot be displayed. It
 *  replaces the null character, because CSS allows no escape for it.
 */
const REPLACEMENTHEX = "fffd";
// A hash value with 3, 4, 6 or 8 digits.
const HEXCOLOR       = /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i;
// Red, green and blue as whole numbers, and an optional opacity between 0 and 1.
const RGBCOLOR       = /^rgba?\(\s*\d{1,3}(?:\s*,\s*\d{1,3}){2}\s*(?:,\s*(?:\d+(?:\.\d+)?|\.\d+)\s*)?\)$/;
// A single word, e.g. `yellow`. The browser ignores a word that is no color.
const COLORNAME      = /^[a-z]+$/i;

/**
 *  Converts a text to a CSS string, with its quotes.
 *
 *  @param value - The text; characters with a meaning in CSS are escaped.
 *
 *  @returns The CSS string.
 *  @throws TypeError if the value is no string.
 *
 *  @issues #8
 */
export function cssString(value: string): string {
  if (typeof value !== "string") throw new TypeError(`cssString: expected a string, got ${String(value)}`);

  const escaped = value.replace(NEEDSESCAPE, character =>
    `\\${(character === NULLCHARACTER) ? REPLACEMENTHEX : character.charCodeAt(0).toString(16)} `);

  return `"${escaped}"`;
}

/**
 *  Checks a color of the settings before it becomes CSS.
 *
 *  @param value - The value to check, of any type.
 *
 *  @returns The color, or `null` if it is no hash value, no `rgb()` or `rgba()`
 *           value and no single word.
 *
 *  @issues #8
 */
export function cssColor(value: unknown): string | null {
  if (typeof value !== "string") return null;

  return [HEXCOLOR, RGBCOLOR, COLORNAME].some(pattern => pattern.test(value)) ? value : null;
}
