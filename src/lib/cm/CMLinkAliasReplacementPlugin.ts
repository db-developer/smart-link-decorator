/**
 *  src/lib/cm/CMLinkAliasReplacementPlugin.ts: ts-notes-smart-link-decorator
 *
 *  Replaces the prefix of an alias with the emoji of its link type while the user
 *  writes.
 *
 *  @module ts-notes-smart-link-decorator/cm/CMLinkAliasReplacementPlugin
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #1 Enforce 100 % coverage thresholds in the Vitest configuration
 *  - #2 A link type without a prefix inserts its emoji again and again
 *  - #3 The cursor lands before the last bracket after a link is completed
 *  - #10 Add ESLint and a type check
 *  - #28 Add file headers and doc comments to all source files
 *  - #32 The prefix is replaced in code and across lines
 *  - #48 Follow the recommendations of the review of the Obsidian directory
 *
 *  © 2025 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import { syntaxTree        } from "@codemirror/language";
import { EditorState,
         Text              } from "@codemirror/state";
import { EditorView,
         ViewPlugin,
         ViewUpdate        } from "@codemirror/view";
import { SLD_SettingsFacet } from "./SettingsFacet";
import { startsWithMark    } from "../utils/match";

/*
 *  The names that Obsidian gives to inline code, to the lines of a code block and to
 *  those of a math block. The name of a node can have more parts, joined with "_".
 */
const CODE = ["inline-code", "hmd-codeblock", "math"];

/**
 *  The extension of the editor that replaces the prefix at the beginning of an alias
 *  with the emoji of its link type, as soon as the user completes a link with "]]" or
 *  the cursor leaves it.
 *
 *  It changes the text of the note, but only after an action of the user, and it does
 *  not display anything. It remembers only the links that wait for their replacement.
 *  The link types are read from {@link SLD_SettingsFacet} every time, so new settings
 *  apply at once.
 *
 *  A link stands in one line, so only the line of the cursor is searched. Code and math
 *  can contain the same characters as a link; they are never changed.
 *
 *  @issues initial implementation, #2, #3, #32
 */
export const CMLinkAliasReplacementPlugin = ViewPlugin.fromClass(
  class {
    // The links whose prefix is replaced as soon as the current update is complete.
    private readonly waiting = new Set<{ from: number }>();

    /**
     *  Forgets the waiting links when the editor is closed or shows another note.
     *
     *  @issues #3
     */
    destroy(): void {
      this.waiting.clear();
    }

    /**
     *  Looks for links that were completed or left. CodeMirror calls this for every
     *  update of the editor.
     *
     *  The text is not changed here, because CodeMirror allows no update during an
     *  update: {@link processAlias} does it afterwards.
     *
     *  @param update - What has changed in the editor.
     *
     *  @issues initial implementation, #3, #32
     */
    update(update: ViewUpdate): void {
      // The note changes while links are waiting: their positions move along.
      for (const link of this.waiting) link.from = update.changes.mapPos(link.from, 1);

      // 1) The text has changed: only what the user types counts, not what a program changes.
      if (update.docChanged && update.transactions.some(tr => tr.isUserEvent("input"))) {
        this.handleLinkCompletion(update);
      }

      // 2) The cursor has moved and may have left a link.
      if (update.selectionSet) {
        this.handleCaretExit(update);
      }
    }

    /**
     *  Replaces the prefix of the link that the user has just completed.
     *
     *  Does nothing if text is selected, or if the characters before the cursor are not
     *  "]]".
     *
     *  @param update - What has changed in the editor.
     *
     *  @issues initial implementation, #32
     */
    private handleLinkCompletion(update: ViewUpdate): void {
      const state = update.state;
      const sel = state.selection.main;

      // Text is selected: there is no single cursor.
      if (!sel.empty) return;

      const cursorPos = sel.from;

      // The two characters before the cursor.
      const tail = state.doc.sliceString(
        Math.max(0, cursorPos - 2),
        cursorPos
      );

      if (tail !== "]]") return;

      // From inside of the brackets: another link can start directly behind the cursor.
      const link = this.findEnclosingWikilink(state.doc, cursorPos - 1);
      if (!link) return;

      this.processAlias(update, link);
    }

    /**
     *  Replaces the prefix of the link that the cursor has just left.
     *
     *  Does nothing if text is or was selected, if the cursor has not moved, or if it
     *  is still inside the same link.
     *
     *  @param update - What has changed in the editor.
     *
     *  @issues initial implementation, #32
     */
    private handleCaretExit(update: ViewUpdate): void {
      const prevSel = update.startState.selection.main;
      const nextSel = update.state.selection.main;

      // Text is selected: there is no single cursor.
      if (!prevSel.empty || !nextSel.empty) return;

      // The text can have changed as well: both positions refer to the new text.
      const prevPos = update.changes.mapPos(prevSel.from);
      const nextPos = nextSel.from;

      if (prevPos === nextPos) return;

      // The link that the cursor was in.
      const link = this.findEnclosingWikilink(update.state.doc, prevPos);
      if (!link) return;

      // The caret is still inside the same link.
      if (nextPos >= link.from && nextPos <= link.to) return;

      // The caret has left the link: replace the prefix of its alias.
      this.processAlias(update, link);
    }

    /**
     *  Schedules the replacement of the prefix for the time after the current update.
     *
     *  The user can go on typing in the meantime. Therefore only the position of the
     *  link is remembered, and {@link replacePrefix} reads the link again.
     *
     *  @param update - What has changed in the editor.
     *  @param link - The range and the text of the link.
     *
     *  @issues initial implementation, #1, #2, #3
     */
    private processAlias(
      update: ViewUpdate,
      link: { from: number; to: number; text: string }
    ): void {
      // Nothing to replace, so there is nothing to wait for either.
      if (!this.extractAlias(update.state, link.text, link.from)) return;

      const view    = update.view;
      const waiting = { from: link.from };

      this.waiting.add(waiting);
      window.setTimeout(() => {
        if (this.waiting.delete(waiting)) this.replacePrefix(view, waiting.from);
      }, 0);
    }

    /**
     *  Replaces the prefix of the link at the given position with its emoji.
     *
     *  Changes nothing if the link does not exist anymore, if its alias has no prefix
     *  (anymore), or if it is no link but a part of code or math.
     *
     *  @param view - The editor.
     *  @param from - The position at which the link starts.
     *
     *  @issues #3, #32
     */
    private replacePrefix(view: EditorView, from: number): void {
      const link = this.findEnclosingWikilink(view.state.doc, from);
      if (!link) return;

      const alias = this.extractAlias(view.state, link.text, link.from);
      if (!alias || this.isCode(view.state, alias.from)) return;

      /*
       *  Without a selection of its own, the update keeps the cursor at its place in
       *  the text: CodeMirror moves it by the length of the emoji.
       */
      view.dispatch({
        changes: {
          from: alias.from,
          to: alias.from + alias.prefixLength,
          insert: alias.emoji,
        },
        userEvent: "input",
      });
    }

    /**
     *  Returns whether a position is in code or in a math block.
     *
     *  @param state - The state of the editor.
     *  @param pos - The position in the text.
     *
     *  @returns `true` for code and math; `false` for other text, and as long as the
     *           parser has not reached the position.
     *
     *  @issues #32
     */
    private isCode(state: EditorState, pos: number): boolean {
      const parts = syntaxTree(state).resolveInner(pos, 1).name.split("_");
      return CODE.some(name => parts.includes(name));
    }

    /**
     *  Returns the link around a position. Its beginning and its end belong to it.
     *
     *  Only the line of the position is searched, backwards to the nearest "[[" and from
     *  there to the first "]]". Of nested links, the inner one is returned.
     *
     *  @param doc - The text of the note.
     *  @param pos - The position in the text.
     *
     *  @returns The range and the text of the link, or `null` if the position is in no
     *           link.
     *
     *  @issues initial implementation, #32
     */
    private findEnclosingWikilink(
      doc: Text,
      pos: number
    ): { from: number; to: number; text: string } | null {
      const line = doc.lineAt(pos);

      const open = line.text.lastIndexOf("[[", pos - line.from);
      if (open === -1) return null;

      const close = line.text.indexOf("]]", open);
      if (close === -1) return null;

      const from = line.from + open;
      const to   = line.from + close + 2;

      if (pos > to) return null;

      return { from, to, text: line.text.slice(open, close + 2) };
    }
    /**
     *  Returns what has to be replaced in the alias of a link.
     *
     *  An alias that starts with the emoji of a link type is left alone. A link type
     *  without a prefix or without an emoji is not complete and never matches.
     *
     *  @param state - The state of the editor, with the link types.
     *  @param linkText - The text of the link, from "[[" to "]]".
     *  @param linkFrom - The position at which the link starts.
     *
     *  @returns The position of the alias, the length of its prefix and the emoji that
     *           replaces it; `null` if the link has no alias, or if the alias has no
     *           prefix of a link type.
     *
     *  @issues initial implementation, #1, #2, #3
     */
    private extractAlias(
      state: EditorState,
      linkText: string,
      linkFrom: number
    ): { from: number; prefixLength: number; emoji: string } | null {
      const pipeIndex = linkText.indexOf("|");
      if (pipeIndex === -1) return null;

      const aliasStart = pipeIndex + 1;

      // Without the closing brackets.
      const alias = linkText.slice(aliasStart, -2);
      if (!alias) return null;

      const mappings = state.facet(SLD_SettingsFacet);

      /*
       *  The prefix has been replaced already. Some emojis start with a character that
       *  can be a prefix, too: without this check, the alias would be changed again
       *  whenever the cursor leaves the link.
       */
      if (mappings.some(m => startsWithMark(alias, m.emoji))) return null;

      const mapping = mappings.find(m => m.emoji && startsWithMark(alias, m.prefix));
      if (!mapping) return null;

      return {
        from: linkFrom + aliasStart,
        prefixLength: mapping.prefix.length,
        emoji: mapping.emoji
      };
    }
  }
);
