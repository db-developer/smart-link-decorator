/**
 *  src/lib/css/linkStyles.ts: ts-notes-smart-link-decorator
 *
 *  Generates the CSS of the link types from the settings.
 *
 *  @module ts-notes-smart-link-decorator/css/linkStyles
 *
 *//*
 *  Issues:
 *  - #7 Use the ts-obsidian packages for settings, translations and logging
 *  - #8 Attach the styles without style elements
 *  - #35 A link type also styles the links of types whose name contains its own
 *
 *  © 2025 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import type { PrefixMapping } from "../types/PrefixMapping";
import      { cssColor,
              cssString     } from "./values";

/**
 *  Returns the selector for the links of a link type, in Live Preview and in the
 *  reading view. In Live Preview, it names no element and no direct parent: Obsidian
 *  has changed the link from `<a>` to `<span>`, and puts another element around a link
 *  to a missing note.
 *
 *  The whole name is compared: it can be a part of the name of another link type, and it
 *  can contain spaces.
 *
 *  @param linkType - The name of the link type.
 *  @param state - What follows the link in the selector, e.g. `:hover`.
 *
 *  @returns The selector.
 *
 *  @issues #8, #35
 */
function selectorOf(linkType: string, state = ""): string {
  const type = `[data-sld-type=${cssString(linkType)}]`;

  return `.cm-s-obsidian .cm-hmd-internal-link.cm-link-alias ${type} .cm-underline${state}, span${type} a.internal-link${state}`;
}

/**
 *  Writes a CSS rule.
 *
 *  @param selector - The selector of the rule.
 *  @param declarations - Its declarations; those without a value are left out.
 *
 *  @returns The rule, one declaration per line.
 *
 *  @issues #8
 */
function ruleOf(selector: string, declarations: [property: string, value: string | null][]): string {
  const lines = declarations.filter(([, value]) => value !== null).map(([property, value]) => `  ${property}: ${value};\n`);

  return `${selector} {\n${lines.join("")}}\n`;
}

/**
 *  Generates the rules of one link type: one for its links, one for a link under
 *  the mouse.
 *
 *  @param mapping - The link type of the settings.
 *
 *  @returns The CSS.
 *
 *  @issues #8
 */
function cssOfLinkType({ linkType, color, colorOpacity, background, backgroundOpacity, underline }: PrefixMapping): string {
  const surface    = cssColor(background, backgroundOpacity);
  const decoration = `${underline ? "underline" : "none"} !important`;

  return ruleOf(selectorOf(linkType), [
    ["color",            cssColor(color, colorOpacity)],
    ["background-color", surface],
    ["border-radius",    "11px"],
    ["font-size",        "14px"],
    ["padding",          "2px 7px 4px 7px"],
    ["text-decoration",  decoration]
  ]) + ruleOf(selectorOf(linkType, ":hover"), [
    ["background-color", surface && `color-mix(in srgb, ${surface} 70%, white)`],
    ["text-decoration",  decoration]
  ]);
}

/**
 *  Generates the CSS of all link types. The settings can be edited by hand, so a
 *  link type without a name is left out, and so is a color that is not recognized.
 *
 *  @param mappings - The link types of the settings.
 *
 *  @returns The CSS, empty if there are no link types.
 *
 *  @issues #8, #35
 */
export function generateLinkCss(mappings: readonly (PrefixMapping | null | undefined)[]): string {
  if (!Array.isArray(mappings)) return "";

  return mappings
    .filter((mapping: PrefixMapping | null | undefined): mapping is PrefixMapping => (typeof mapping?.linkType === "string") && (mapping.linkType !== ""))
    .map(cssOfLinkType)
    .join("");
}
