/**
 *  src/lib/settings/character.ts: ts-notes-smart-link-decorator
 *
 *  Characters as the user sees them: an emoji counts as one, even if it
 *  consists of several code points.
 *
 *  @module ts-notes-smart-link-decorator/settings/character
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

// Splits a text into the characters the user sees.
const SEGMENTER = new Intl.Segmenter();

/**
 *  Returns the last character of a text.
 *
 *  @param text - The text.
 *
 *  @returns The character, or `undefined` if the text is empty.
 *
 *  @issues #7
 */
function lastCharacter(text: string): string | undefined {
  return Array.from(SEGMENTER.segment(text), ({ segment }) => segment).at(-1);
}

/**
 *  Returns the character the user has just typed or pasted into a field: the
 *  one in front of the caret. The rest of the text is what it replaces.
 *
 *  @param text - The text of the field.
 *  @param caret - The position of the caret, `null` for the end of the text.
 *
 *  @returns The character; the last one of the text if there is none in front of
 *           the caret, and an empty text if the field is empty or holds no text.
 *
 *  @issues #7
 */
export function typedCharacter(text: string, caret: number | null): string {
  if (typeof text !== "string") return "";

  return lastCharacter(text.slice(0, caret ?? text.length)) ?? lastCharacter(text) ?? "";
}
