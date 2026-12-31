/**
 *  src/lib/utils/match.ts: ts-notes-smart-link-decorator
 *
 *  Compares the alias of a link with the prefix and the emoji of a link type.
 *
 *  @module ts-notes-smart-link-decorator/utils/match
 *
 *//*
 *  Issues:
 *  - #2 A link type without a prefix inserts its emoji again and again
 *  - #41 Links with brackets or a second "|" in the alias are not styled in Live Preview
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
 *  Returns whether the alias starts with the mark of a link type. An empty mark
 *  matches nothing, unlike `alias.startsWith("")`: a link type that is not complete
 *  would match every link otherwise.
 *
 *  @param alias - The alias of a link.
 *  @param mark - The prefix or the emoji of a link type.
 *
 *  @returns `true` if the alias starts with the mark; `false` if not, or if one of
 *           them is empty or missing.
 *
 *  @issues #2
 */
export function startsWithMark(alias: string, mark: string): boolean {
  return Boolean(alias && mark) && alias.startsWith(mark);
}

/**
 *  Returns what can be seen of a text: without zero-width spaces, and without spaces at
 *  its beginning and its end. A zero-width space in front of an emoji would hide it.
 *
 *  @param text - The text or the alias of a link.
 *
 *  @returns The visible text; an empty string if nothing is left, or if the text is
 *           missing.
 *
 *  @issues #41
 */
export function toVisibleText(text: string | null | undefined): string {
  return (text ?? "").replace(/\u200B/g, "").trim();
}
