/**
 *  src/test/05.cm/10.00.CMLinkDecoratorPlugin.test.ts: ts-notes-smart-link-decorator
 *
 *  Links in the editor get the link type of their alias and keep it up to date.
 *
 *//*
 *  Issues:
 *  - #11 Cover the suggester, the settings page and the alias replacement with tests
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
import { Compartment,
         EditorState           } from "@codemirror/state";
import { EditorView            } from "@codemirror/view";
import { CMLinkDecoratorPlugin } from "../../lib/cm/CMLinkDecoratorPlugin";
import { SLD_SettingsFacet     } from "../../lib/cm/SettingsFacet";
import { wikilinks             } from "../__mocks__/wikilinks";
import { defined,
         invalid,
         mapping               } from "../helpers";

// The part of the editor with the link types, so that a test can replace them.
const settings = new Compartment();

/**
 *  Returns an editor whose links of the type "person" start with 🧑.
 *
 *  @param doc - The text of the note.
 *
 *  @returns The editor.
 *
 *  @issues #11
 */
function createView(doc: string): EditorView {
  const extensions = [wikilinks, CMLinkDecoratorPlugin, settings.of(SLD_SettingsFacet.of([mapping("@", "🧑", "person")]))];
  return new EditorView({ state: EditorState.create({ doc, extensions }) });
}

/**
 *  Returns the decorated links that the editor shows.
 *
 *  @param view - The editor.
 *
 *  @returns Text and link type of every link.
 *
 *  @issues #11
 */
function shownLinks(view: EditorView): [string | null, string | null][] {
  return Array.from(view.contentDOM.querySelectorAll("[data-sld-type]"))
           .map(el => [el.textContent, el.getAttribute("data-sld-type")]);
}

/**
 *  Returns the aliases around which the editor shows an element of their own.
 *
 *  @param view - The editor.
 *
 *  @returns The text of every such alias, and the number of parts in its element.
 *
 *  @issues #48
 */
function shownAliases(view: EditorView): [string | null, number][] {
  return Array.from(view.contentDOM.querySelectorAll(".smartlink-parts"))
           .map(el => [el.textContent, el.querySelectorAll("[data-sld-type]").length]);
}

describe("Running 05.cm/10.00.CMLinkDecoratorPlugin.test.ts", () => {
  describe("Testing CMLinkDecoratorPlugin", () => {
    test("decorates the links of a note that is opened", () => {
      expect(shownLinks(createView("See [[Anna|🧑Anna]] and [[Berlin|📌Berlin]]."))).toEqual([["[[Anna|🧑Anna]]", "person"]]);
    });

    test("decorates a link that is added", () => {
      const view = createView("See ");
      view.dispatch({ changes: { from: 4, insert: "[[Anna|🧑Anna]]" } });

      expect(shownLinks(view)).toEqual([["[[Anna|🧑Anna]]", "person"]]);
    });

    test("uses new settings at once", () => {
      const view = createView("See [[Anna|🧑Anna]] and [[Berlin|📌Berlin]].");
      view.dispatch({ effects: settings.reconfigure(SLD_SettingsFacet.of([mapping(">", "📌", "location")])) });

      expect(shownLinks(view)).toEqual([["[[Berlin|📌Berlin]]", "location"]]);
    });

    test("keeps the decorations if only the cursor moves", () => {
      const view   = createView("See [[Anna|🧑Anna]].");
      const before = defined(view.plugin(CMLinkDecoratorPlugin), "the plugin").decorations;
      view.dispatch({ selection: { anchor: 2 } });

      expect(defined(view.plugin(CMLinkDecoratorPlugin), "the plugin").decorations).toBe(before);
    });

    test("puts one element around an alias with several parts", () => {
      const view = createView("[[Anna|🧑Anna]] [[Anna|🧑Anna [x] y]]");

      expect(shownAliases(view)).toEqual([["🧑Anna [x] y", 1]]);
    });

    test("updates the element around an alias", () => {
      const view = createView("[[Anna|🧑Anna]]");
      expect(shownAliases(view)).toEqual([]);

      view.dispatch({ changes: { from: 13, insert: " [x] y" } });
      expect(shownAliases(view)).toEqual([["🧑Anna [x] y", 1]]);

      view.dispatch({ effects: settings.reconfigure(SLD_SettingsFacet.of([])) });
      expect(shownAliases(view)).toEqual([]);
    });

    test("an error in the plugin leaves the editor as it is", () => {
      const errors: unknown[] = [];
      const extensions = [
        wikilinks, CMLinkDecoratorPlugin, SLD_SettingsFacet.of([mapping(invalid(/@/), "🧑", "person")]),
        EditorView.exceptionSink.of(error => { errors.push(error); })
      ];
      const view = new EditorView({ state: EditorState.create({ doc: "[[Anna|🧑Anna [x] y]]", extensions }) });

      expect(errors).toEqual([expect.any(TypeError)]);
      expect(view.contentDOM.textContent).toBe("[[Anna|🧑Anna [x] y]]");
    });
  });
});
