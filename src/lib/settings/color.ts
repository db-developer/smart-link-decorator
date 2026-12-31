/**
 *  src/lib/settings/color.ts: ts-notes-smart-link-decorator
 *
 *  Colors and opacities as the settings store them. A color is selected, never
 *  typed: from the list of names or with the color picker.
 *
 *  @module ts-notes-smart-link-decorator/settings/color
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

/**
 *  The colors of Obsidian that can be selected, by the names of their CSS
 *  variables without the leading hyphens. Only the names are fixed: which of
 *  them exist and how they look is up to the theme.
 */
export const COLORNAMES = [
  "color-red", "color-orange", "color-yellow", "color-green", "color-cyan", "color-blue", "color-purple", "color-pink",
  "interactive-accent",
  "text-normal", "text-muted", "text-faint", "text-accent", "text-success", "text-warning", "text-error",
  "highlight-background", "background-secondary"
] as const;

// Opacity of a color that is not transparent, in percent.
export const FULLOPACITY = 100;

// The form of a color of the color picker, in lower or upper case.
const HEXCOLOR = /^#[\da-f]{6}$/i;
// A hash value with one or two digits for every part, with or without an opacity.
const ANYHEX   = /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i;
// The most digits of a hash value with one digit for every part.
const MAXSHORT = 4;
// Red, green and blue as whole numbers, and an optional opacity between 0 and 1.
const RGBCOLOR = /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(?:,\s*(\d*\.?\d+)\s*)?\)$/;
// The highest value of a part of a color.
export const MAXBYTE = 255;
// How many parts a color has without its opacity: red, green and blue.
const RGBPARTS = 3;

// A color of Obsidian; how it looks depends on the theme.
export type ColorName = typeof COLORNAMES[number];

// A color of the color picker, `#nnnnnn` in lower case.
export type HexColor = `#${string}`;

// A color without its opacity, and the opacity in percent.
export interface ParsedColor { color: HexColor; opacity: number }

// A color of the settings; empty is the color of Obsidian or the theme.
export type Color = "" | ColorName | HexColor;

/**
 *  Tells whether the value is the name of a color of Obsidian.
 *
 *  @param value - The value to check, of any type.
 *
 *  @returns `true` if the value is one of {@link COLORNAMES}.
 *
 *  @issues #7
 */
export function isColorName(value: unknown): value is ColorName {
  return COLORNAMES.some(name => name === value);
}

/**
 *  Converts a hash value to lower case.
 *
 *  @param value - The value to convert, of any type.
 *
 *  @returns The hash value, or `null` if the value is not `#nnnnnn`.
 *
 *  @issues #7
 */
export function toHexColor(value: unknown): HexColor | null {
  return ((typeof value === "string") && HEXCOLOR.test(value)) ? `#${value.slice(1).toLowerCase()}` : null;
}

/**
 *  Recognizes a color of the settings. They can be edited by hand, so their
 *  content is not trusted.
 *
 *  @param value - The value to recognize, of any type.
 *
 *  @returns The color, empty for the default, or `null` if the value is no color.
 *
 *  @issues #7
 */
export function toColor(value: unknown): Color | null {
  return ((value === "") || isColorName(value)) ? value : toHexColor(value);
}

/**
 *  Tells whether the value is an opacity: a whole number from 0 to 100.
 *
 *  @param value - The value to check, of any type.
 *
 *  @returns `true` if the value is an opacity in percent.
 *
 *  @issues #7
 */
export function isOpacity(value: unknown): value is number {
  return (typeof value === "number") && Number.isInteger(value) && (value >= 0) && (value <= FULLOPACITY);
}

/**
 *  Converts a number to two hexadecimal digits.
 *
 *  @param value - A whole number from 0 to 255.
 *
 *  @returns The digits in lower case, e.g. `0f` for 15.
 *  @throws TypeError if the value is no number.
 *  @throws RangeError if it is not a whole number from 0 to 255.
 *
 *  @issues #7
 */
export function toHexByte(value: number): string {
  if (typeof value !== "number") throw new TypeError(`toHexByte: expected a number, got ${String(value)}`);
  if ((!Number.isInteger(value)) || (value < 0) || (value > MAXBYTE)) throw new RangeError(`toHexByte: expected a whole number from 0 to ${MAXBYTE}, got ${value}`);

  return value.toString(16).padStart(2, "0");
}

/**
 *  Joins the parts of a color to a hash value.
 *
 *  @param parts - Red, green and blue, each from 0 to 255.
 *
 *  @returns The hash value.
 *  @throws RangeError if a part is not a whole number from 0 to 255.
 *
 *  @issues #7
 */
function joinParts(parts: number[]): HexColor {
  return `#${parts.map(toHexByte).join("")}`;
}

/**
 *  Separates a hash value of any length into color and opacity.
 *
 *  @param text - The hash value with 3, 4, 6 or 8 digits.
 *
 *  @returns The color and its opacity.
 *
 *  @issues #7
 */
function parseHex(text: string): ParsedColor {
  const digits = text.slice(1);
  const pairs  = (digits.length > MAXSHORT) ? digits : digits.replace(/./g, "$&$&");
  const parts  = Array.from(pairs.matchAll(/../g), ([pair]) => parseInt(pair, 16));
  const [alpha = MAXBYTE] = parts.slice(RGBPARTS);

  return { color: joinParts(parts.slice(0, RGBPARTS)), opacity: Math.round((alpha * FULLOPACITY) / MAXBYTE) };
}

/**
 *  Separates a CSS color into its hash value and its opacity: a color as a
 *  browser computes it, or one that an older version of the plugin has saved.
 *
 *  @param value - The value to read, of any type.
 *
 *  @returns The color and its opacity, or `null` if the value is no hash value and
 *           no `rgb()` or `rgba()` value.
 *
 *  @issues #7
 */
export function parseColor(value: unknown): ParsedColor | null {
  if (typeof value !== "string") return null;

  const text = value.trim();
  if (ANYHEX.test(text)) return parseHex(text);

  const [, red, green, blue, alpha = 1] = RGBCOLOR.exec(text) ?? [];
  const parts = [red, green, blue].map(Number);
  // without a match, every part is `NaN`
  if (!parts.every(part => part <= MAXBYTE)) return null;

  return { color: joinParts(parts), opacity: Math.round(Math.min(Number(alpha), 1) * FULLOPACITY) };
}
