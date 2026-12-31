/**
 *  src/lib/settings/SmartLinkSettings.ts: ts-notes-smart-link-decorator
 *
 *  The settings of the plugin and their default values.
 *
 *  @module ts-notes-smart-link-decorator/settings/SmartLinkSettings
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
import      { FULLOPACITY   } from "./color";
import type { PrefixMapping } from "../types/PrefixMapping";

// The numbers of characters that can be selected for the suggestion of aliases.
export const ALIASMINLENGTHS = [1, 2, 3, 4, 5] as const;

// One of these numbers.
export type AliasMinLength = typeof ALIASMINLENGTHS[number];

// The number without a setting.
export const DEFAULTALIASMINLENGTH: AliasMinLength = 2;

/**
 *  The settings of the plugin, as stored in its `data.json`.
 */
export interface SmartLinkSettings {
  // The link types, in the order of the settings page.
  mappings: PrefixMapping[];
  // How many characters have to follow the prefix before aliases are suggested.
  aliasMinLength: AliasMinLength;
}

/**
 *  Creates a link type with the given fields. All others are empty, and the colors
 *  are not transparent.
 *
 *  @param fields - The fields that differ from an empty link type; default: none.
 *
 *  @returns A new link type. It throws no exception, also not for `null`.
 *
 *  @issues #7
 */
export function createMapping(fields: Partial<PrefixMapping> = {}): PrefixMapping {
  return {
    prefix: "", emoji: "", linkType: "",
    color: "", colorOpacity: FULLOPACITY, background: "", backgroundOpacity: FULLOPACITY,
    underline: false,
    ...fields
  };
}

/**
 *  Creates the default settings. Every call returns a new object, because the
 *  settings page changes the settings in place.
 *
 *  @returns The settings with the link types person and location.
 *
 *  @issues #7, #20
 */
export function createDefaultSettings(): SmartLinkSettings {
  return {
    mappings: [
      createMapping({ prefix: "@", emoji: "🧑", linkType: "person",   color: "#ffb347", background: "#ffa500", backgroundOpacity: 15 }),
      createMapping({ prefix: ">", emoji: "📌", linkType: "location", color: "#4fc3f7", background: "#4fc3f7", backgroundOpacity: 15 })
    ],
    aliasMinLength: DEFAULTALIASMINLENGTH
  };
}
