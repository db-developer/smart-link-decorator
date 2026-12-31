/**
 *  src/lib/dom/MarkdownPostProcessor.ts: ts-notes-smart-link-decorator
 *
 *  What a class has to offer that processes rendered notes.
 *
 *  @module ts-notes-smart-link-decorator/dom/MarkdownPostProcessor
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #10 Add ESLint and a type check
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
import { MarkdownPostProcessorContext } from "obsidian";
import { SmartLinkSettings            } from "../settings/SmartLinkSettings";

/**
 *  Processes the blocks of a rendered note. {@link MarkdownPostProcessorPlugin} runs it
 *  with the current settings.
 *
 *  @issues none (initial implementation)
 */
export interface MarkdownPostProcessor {
  // The settings of the plugin; they are set before every run.
  settings: SmartLinkSettings;

  /**
   *  Processes one block. It changes only what is inside of the block.
   *
   *  The context is missing if the plugin processes a note that Obsidian has rendered
   *  already.
   *
   *  @param el - The rendered block.
   *  @param ctx - What Obsidian knows about the block.
   *
   *  @issues none (initial implementation)
   */
  onPostProcess(el: HTMLElement, ctx?: MarkdownPostProcessorContext): void;
}
