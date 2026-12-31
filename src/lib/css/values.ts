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
import      { FULLOPACITY,
              isColorName,
              isOpacity,
              MAXBYTE,
              toHexByte,
              toHexColor } from "../settings/color";
import type { Color      } from "../settings/color";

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
 *  Combines a color of the settings with its opacity. A color of Obsidian
 *  becomes its CSS variable, so that it follows the theme; a hash value gets
 *  the opacity as its last two digits.
 *
 *  @param color - The color of the settings.
 *  @param opacity - The opacity in percent; an invalid one counts as 100 %.
 *
 *  @returns The CSS color, or `null` if the color is empty or unknown.
 *
 *  @issues #7, #8
 */
export function cssColor(color: Color, opacity: number): string | null {
  const isOpaque = (!isOpacity(opacity)) || (opacity === FULLOPACITY);

  if (isColorName(color)) return isOpaque ? `var(--${color})` : `color-mix(in srgb, var(--${color}) ${opacity}%, transparent)`;

  const hex = toHexColor(color);
  return (hex && (!isOpaque)) ? hex + toHexByte(Math.round((opacity * MAXBYTE) / FULLOPACITY)) : hex;
}
