/**
 *  src/test/helpers.ts: ts-notes-smart-link-decorator
 *
 *  Helpers for the tests; never imported by production code.
 *
 *//*
 *  Issues:
 *  - #10 Add ESLint and a type check
 *  - #11 Cover the suggester, the settings page and the alias replacement with tests
 *
 *  © 2026, db-developer.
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
 *  Returns `value` typed as `T`, so a test can pass a deliberately invalid
 *  value (wrong type, `null`, ...) to a typed parameter.
 */
export function invalid<T>(value: unknown): T {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- tests pass invalid input on purpose
  return value as T;
}

/**
 *  Returns `value` if it is defined and throws otherwise, so a test can use a
 *  value that the compiler types as possibly missing without an assertion.
 */
export function defined<T>(value: T | null | undefined, what: string): T {
  if ((value === undefined) || (value === null)) throw new Error(`expected ${what} to be defined`);
  return value;
}

/**
 *  Returns a link type with a neutral styling.
 */
export function mapping(prefix: string, emoji: string, linkType: string): PrefixMapping {
  return { prefix, emoji, linkType, color: "#000000", background: "#ffffff", backgroundAlpha: 1, underline: false };
}

/**
 *  Returns the ranges of a set of decorations with the attributes they add.
 */
export function rangesOf(decorations: DecorationSet): { from: number; to: number; attributes: Record<string, string> }[] {
  const ranges: ReturnType<typeof rangesOf> = [];

  for (const iter = decorations.iter(); iter.value; iter.next()) {
    const { attributes } = invalid<{ attributes: Record<string, string> }>(iter.value.spec);
    ranges.push({ from: iter.from, to: iter.to, attributes });
  }
  return ranges;
}
