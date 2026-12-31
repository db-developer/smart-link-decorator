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
 *
 *  © 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import      { FULLOPACITY   } from "./color";
import type { PrefixMapping } from "../types/PrefixMapping";

/**
 *  The settings of the plugin, as stored in its `data.json`.
 */
export interface SmartLinkSettings {
  // The link types, in the order of the settings page.
  mappings: PrefixMapping[];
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
 *  @issues #7
 */
export function createDefaultSettings(): SmartLinkSettings {
  return {
    mappings: [
      createMapping({ prefix: "@", emoji: "🧑", linkType: "person",   color: "#ffb347", background: "#ffa500", backgroundOpacity: 15 }),
      createMapping({ prefix: ">", emoji: "📌", linkType: "location", color: "#4fc3f7", background: "#4fc3f7", backgroundOpacity: 15 })
    ]
  };
}
