/**
 *  src/test/helpers.ts: ts-notes-smart-link-decorator
 *
 *  Helpers for the tests; never imported by production code.
 *
 *//*
 *  Issues:
 *  - #8 Attach the styles without style elements
 *  - #10 Add ESLint and a type check
 *  - #11 Cover the suggester, the settings page and the alias replacement with tests
 *  - #28 Add file headers and doc comments to all source files
 *
 *  © 2025 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import type { DecorationSet } from "@codemirror/view";
import type { PrefixMapping } from "../lib/types/PrefixMapping";

/**
 *  Returns `value` typed as `T`, so a test can pass a deliberately invalid value (wrong
 *  type, `null`, ...) to a typed parameter.
 *
 *  @param value - Any value.
 *
 *  @returns The same value.
 *
 *  @issues #10
 */
export function invalid<T>(value: unknown): T {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- tests pass invalid input on purpose
  return value as T;
}

/**
 *  Returns `value` if it is defined, so a test can use a value that the compiler types
 *  as possibly missing without an assertion.
 *
 *  @param value - The value, possibly missing.
 *  @param what - What the value is, for the message.
 *
 *  @returns The same value.
 *
 *  @throws An error if the value is `null` or `undefined`.
 *
 *  @issues #10
 */
export function defined<T>(value: T | null | undefined, what: string): T {
  if ((value === undefined) || (value === null)) throw new Error(`expected ${what} to be defined`);
  return value;
}

/**
 *  Returns a link type with a neutral styling.
 *
 *  @param prefix - The prefix.
 *  @param emoji - The emoji.
 *  @param linkType - The name.
 *
 *  @returns The link type.
 *
 *  @issues #11
 */
export function mapping(prefix: string, emoji: string, linkType: string): PrefixMapping {
  return { prefix, emoji, linkType, color: "#000000", colorOpacity: 100, background: "#ffffff", backgroundOpacity: 100, underline: false };
}

/**
 *  Returns the content of a set of decorations.
 *
 *  @param decorations - The decorations.
 *
 *  @returns The ranges with the attributes they add.
 *
 *  @issues #11
 */
export function rangesOf(decorations: DecorationSet): { from: number; to: number; attributes: Record<string, string> }[] {
  const ranges: ReturnType<typeof rangesOf> = [];

  for (const iter = decorations.iter(); iter.value; iter.next()) {
    const { attributes } = invalid<{ attributes: Record<string, string> }>(iter.value.spec);
    ranges.push({ from: iter.from, to: iter.to, attributes });
  }
  return ranges;
}

// A style sheet that belongs to somebody else and has to stay as it is.
export const OTHERSHEET = ".other { color: red; }";

/**
 *  Opens another window, with a style sheet of its own.
 *
 *  @returns The document of the window.
 *
 *  @issues #8
 */
export function createDocument(): Document {
  const frame = document.createElement("iframe");
  document.body.append(frame);

  const doc   = defined(frame.contentDocument, "the document of the window");
  const sheet = new (defined(doc.defaultView, "the window").CSSStyleSheet)();
  sheet.replaceSync(OTHERSHEET);
  doc.adoptedStyleSheets = [sheet];
  return doc;
}

/**
 *  Returns the rules of all constructed style sheets of a document.
 *
 *  @param doc - The document.
 *
 *  @returns One text per style sheet.
 *
 *  @issues #8
 */
export function sheetTexts(doc: Document): string[] {
  return doc.adoptedStyleSheets.map(sheet => Array.from(sheet.cssRules).map(rule => rule.cssText).join("\n"));
}

/**
 *  Closes all other windows and removes the constructed style sheets.
 *
 *  @issues #8
 */
export function resetWindows(): void {
  document.body.replaceChildren();
  document.adoptedStyleSheets = [];
}
