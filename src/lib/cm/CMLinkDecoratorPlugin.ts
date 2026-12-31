/**
 *  src/lib/cm/CMLinkDecoratorPlugin.ts: ts-notes-smart-link-decorator
 *
 *  Displays the links in Live Preview with the styles of their link types.
 *
 *  @module ts-notes-smart-link-decorator/cm/CMLinkDecoratorPlugin
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #10 Add ESLint and a type check
 *  - #28 Add file headers and doc comments to all source files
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
import { Decoration,
         DecorationSet,
         EditorView,
         ViewPlugin,
         ViewUpdate           } from "@codemirror/view";
import { buildAliasDecorations,
         buildLinkDecorations } from "./buildDecorations";
import { SLD_SettingsFacet    } from "./SettingsFacet";

/**
 *  The extension of the editor that marks every link with an alias with its link type.
 *  The style sheet of the plugin gives the marked links their look.
 *
 *  The decorations are built again only if the text, the visible part of the note or
 *  the link types in {@link SLD_SettingsFacet} have changed.
 *
 *  @issues initial implementation, #48
 */
export const CMLinkDecoratorPlugin = ViewPlugin.fromClass(
  class {
    // The decorations of the links that the editor shows.
    decorations: DecorationSet;
    // The decorations around the aliases that Obsidian splits into several parts.
    aliases:     DecorationSet;

    /**
     *  Decorates the links of a note that is opened.
     *
     *  @param view - The editor.
     *
     *  @issues none (initial implementation)
     */
    constructor(view: EditorView) {
      const settings = view.state.facet(SLD_SettingsFacet);
      this.decorations = buildLinkDecorations(view, settings);
      this.aliases     = buildAliasDecorations(view, this.decorations);
    }

    /**
     *  Decorates the links again if something has changed that they depend on.
     *  CodeMirror calls this for every update of the editor.
     *
     *  @param update - What has changed in the editor.
     *
     *  @issues none (initial implementation)
     */
    update(update: ViewUpdate) {
      if (update.docChanged || update.viewportChanged ||
          update.startState.facet(SLD_SettingsFacet) !== update.state.facet(SLD_SettingsFacet)) {
        const settings = update.state.facet(SLD_SettingsFacet);
        this.decorations = buildLinkDecorations(update.view, settings);
        this.aliases     = buildAliasDecorations(update.view, this.decorations);
      }
    }
  },
  {
    // CodeMirror reads the decorations of the plugin here.
    decorations: (instance) => instance.decorations,

    /*
     *  Outer decorations go around the elements that Obsidian creates for the parts of an
     *  alias. With regular ones, there would be an element inside of each part.
     */
    provide: plugin => EditorView.outerDecorations.of(view => view.plugin(plugin)?.aliases ?? Decoration.none),
  }
);