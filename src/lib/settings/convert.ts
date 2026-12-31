/**
 *  src/lib/settings/convert.ts: ts-notes-smart-link-decorator
 *
 *  Reads saved settings: those of today, those of version 1.1.1, and those that
 *  were changed by hand.
 *
 *  @module ts-notes-smart-link-decorator/settings/convert
 *
 *//*
 *  Issues:
 *  - #7 Use the ts-obsidian packages for settings, translations and logging
 *  - #20 Add a setting for the number of characters before aliases are suggested
 *
 *  © 2025 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import      { ALIASMINLENGTHS,
              DEFAULTALIASMINLENGTH } from "./SmartLinkSettings";
import type { AliasMinLength        } from "./SmartLinkSettings";
import      { FULLOPACITY,
              isOpacity,
              parseColor,
              toColor               } from "./color";
import type { Color                 } from "./color";
import type { PrefixMapping         } from "../types/PrefixMapping";

/**
 *  Tells whether the value has fields that can be read.
 *
 *  @param value - The value to check, of any type.
 *
 *  @returns `true` if the value is an object.
 *
 *  @issues #7
 */
function isRecord(value: unknown): value is Record<string, unknown> {
  return (typeof value === "object") && (value !== null);
}

/**
 *  Returns a saved text.
 *
 *  @param value - The saved value, of any type.
 *
 *  @returns The text, empty if the value is no text.
 *
 *  @issues #7
 */
function toText(value: unknown): string {
  return (typeof value === "string") ? value : "";
}

/**
 *  Returns a saved color and its opacity. Version 1.1.1 stored the opacity of the
 *  background as a part of the color, e.g. `rgba(255,165,0,0.15)`.
 *
 *  @param value - The saved color, of any type.
 *  @param saved - The saved opacity in percent, of any type.
 *
 *  @returns The color, empty if it is unknown, and its opacity in percent.
 *
 *  @issues #7
 */
function toColorWithOpacity(value: unknown, saved: unknown): { color: Color; opacity: number } {
  const color = toColor(value);
  if (color !== null) return { color, opacity: isOpacity(saved) ? saved : FULLOPACITY };

  return parseColor(value) ?? { color: "", opacity: FULLOPACITY };
}

/**
 *  Returns a saved link type with exactly the fields of today.
 *
 *  @param saved - The saved link type.
 *
 *  @returns The link type; unusable values are replaced by empty ones.
 *
 *  @issues #7
 */
function toMapping(saved: Record<string, unknown>): PrefixMapping {
  const text       = toColorWithOpacity(saved["color"], saved["colorOpacity"]);
  const background = toColorWithOpacity(saved["background"], saved["backgroundOpacity"]);

  return {
    prefix:            toText(saved["prefix"]),
    emoji:             toText(saved["emoji"]),
    linkType:          toText(saved["linkType"]),
    color:             text.color,
    colorOpacity:      text.opacity,
    background:        background.color,
    backgroundOpacity: background.opacity,
    underline:         saved["underline"] === true
  };
}

/**
 *  Reads the link types of saved settings. Their file can be edited by hand, so its
 *  content is not trusted.
 *
 *  @param saved - The saved link types, of any type.
 *
 *  @returns New link types in the same order; without those that are no objects.
 *
 *  @issues #7
 */
export function toMappings(saved: unknown): PrefixMapping[] {
  return Array.isArray(saved) ? saved.filter(isRecord).map(toMapping) : [];
}

/**
 *  Reads the number of characters after which aliases are suggested. Version 1.1.1
 *  did not save it.
 *
 *  @param saved - The saved number, of any type.
 *
 *  @returns The number, or the default if it is none of those that can be selected.
 *
 *  @issues #20
 */
export function toAliasMinLength(saved: unknown): AliasMinLength {
  return ALIASMINLENGTHS.find(length => length === saved) ?? DEFAULTALIASMINLENGTH;
}
