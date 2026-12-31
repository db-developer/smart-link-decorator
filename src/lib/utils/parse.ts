/**
 *  src/lib/utils/parse.ts: ts-notes-smart-link-decorator
 *
 *  Splits the text of a link into its parts.
 *
 *  @module ts-notes-smart-link-decorator/utils/parse
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #14 Remove unused code and translate the German comments
 *  - #28 Add file headers and doc comments to all source files
 *  - #41 Links with brackets or a second "|" in the alias are not styled in the editor
 *
 *  © 2025 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */

/*
 *  A link with an alias, [[target|alias]]; the groups are the target and the alias. The
 *  alias can contain "|" and single brackets, but neither "[[" nor "]]".
 */
const WIKI_LINK_REGEX = /^\[\[([^|\]]*)\|((?:(?!\[\[|\]\]).)*)\]\]$/;

/**
 *  Splits a link with an alias, `[[target|alias]]`, into its parts. Spaces are kept.
 *  The first "|" separates them, every further one belongs to the alias.
 *
 *  @param linkString - The text of the link, from `[[` to `]]`.
 *
 *  @returns The target and the alias. A missing part is an empty string; both are empty
 *           if the text is no link with an alias.
 *
 *  @issues initial implementation, #41
 */
export function parseWikiLink(linkString: string): [string, string] {
  const match = linkString.match(WIKI_LINK_REGEX);

  // Without a match, both parts are empty.
  const filename = match?.[1] ?? "";
  const alias    = match?.[2] ?? "";

  return [filename, alias];
}