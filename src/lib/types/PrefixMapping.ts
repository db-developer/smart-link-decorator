/**
 *  src/lib/types/PrefixMapping.ts: ts-notes-smart-link-decorator
 *
 *  A link type of the settings.
 *
 *  @module ts-notes-smart-link-decorator/types/PrefixMapping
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
import type { Color } from "../settings/color";

/**
 *  A link type: how the plugin recognizes its links, and how they are displayed. An
 *  empty color leaves the display of Obsidian or the theme unchanged.
 */
export interface PrefixMapping {
  // The character that is replaced with the emoji at the beginning of an alias.
  prefix: string;
  // The emoji at the beginning of the alias; it tells the link type.
  emoji: string;
  // The name of the link type, which notes carry as a tag or as a property.
  linkType: string;
  // The color of the text.
  color: Color;
  // The opacity of the text color in percent, from 0 to 100.
  colorOpacity: number;
  // The color behind the text.
  background: Color;
  // The opacity of the background in percent, from 0 to 100.
  backgroundOpacity: number;
  // Underlines the link.
  underline: boolean;
}
