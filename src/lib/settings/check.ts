/**
 *  src/lib/settings/check.ts: ts-notes-smart-link-decorator
 *
 *  Checks a link type before it is saved.
 *
 *  @module ts-notes-smart-link-decorator/settings/check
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
import type { PrefixMapping } from "../types/PrefixMapping";

/*
 *  A prefix is a single UTF-16 unit, because the suggestion list compares single
 *  units; most emojis consist of two (surrogates). A space ends the trigger of the
 *  suggestion list, and the characters `[ ] |` have a meaning in a link.
 */
// eslint-disable-next-line no-control-regex -- control characters are what has to be found
const PREFIX = /^[^\s[\]|\u0000-\u001f\u007f\ud800-\udfff]$/;

/**
 *  The problems a link type can have; each one is the key of its message.
 */
export type MappingProblem =
  | "problem.prefix.character"
  | "problem.prefix.duplicate"
  | "problem.emoji"
  | "problem.name";

/**
 *  The problems of a link type: the key is the field that has to be corrected, the
 *  value is its problem. Fields without a problem are missing.
 */
export type MappingProblems = Partial<Record<keyof PrefixMapping, MappingProblem>>;

/**
 *  Returns the problems of the link type, an empty object if it can be saved. Colors
 *  and opacities need no check: the user can only select them.
 *
 *  @param mapping - The link type to check.
 *  @param others - The prefixes of all other link types.
 *
 *  @returns The problems by field, see {@link MappingProblems}.
 *  @throws TypeError if a parameter is missing.
 *
 *  @issues #7
 */
export function checkMapping(mapping: PrefixMapping, others: string[]): MappingProblems {
  if (!mapping)               throw new TypeError(`checkMapping: expected a link type, got ${String(mapping)}`);
  if (!Array.isArray(others)) throw new TypeError(`checkMapping: expected the other prefixes, got ${String(others)}`);

  const problems: MappingProblems = {};

  if      (!PREFIX.test(mapping.prefix))    problems.prefix   = "problem.prefix.character";
  else if (others.includes(mapping.prefix)) problems.prefix   = "problem.prefix.duplicate";

  if (mapping.emoji.trim() === "")          problems.emoji    = "problem.emoji";
  if (mapping.linkType.trim() === "")       problems.linkType = "problem.name";

  return problems;
}
