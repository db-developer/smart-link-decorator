/**
 *  src/lib/suggester/SmartLinkSuggestion.ts: ts-notes-smart-link-decorator
 *
 *  An entry of the suggestion list.
 *
 *  @module ts-notes-smart-link-decorator/suggester/SmartLinkSuggestion
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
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
import type { TFile } from "obsidian";

/**
 *  A note that is suggested, and why.
 *
 *  @issues none (initial implementation)
 */
export interface SmartLinkSuggestion {
  // The note that the link leads to if the entry is selected.
  file: TFile;

  // The text of the entry and of the link: the name of the note, or the alias that was found.
  displayName: string;

  // Whether the name of the note was found ("filename") or one of its aliases ("alias").
  matchType: "filename" | "alias";
}