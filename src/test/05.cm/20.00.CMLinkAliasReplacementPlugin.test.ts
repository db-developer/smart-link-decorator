/**
 *  src/test/05.cm/20.00.CMLinkAliasReplacementPlugin.test.ts: ts-notes-smart-link-decorator
 *
 *  The prefix of an alias becomes the emoji when a link is completed or left.
 *
 *//*
 *  Issues:
 *  - #2 A link type without a prefix inserts its emoji again and again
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
import      { EditorSelection,
              EditorState                  } from "@codemirror/state";
import      { EditorView                   } from "@codemirror/view";
import      { CMLinkAliasReplacementPlugin } from "../../lib/cm/CMLinkAliasReplacementPlugin";
import      { SLD_SettingsFacet            } from "../../lib/cm/SettingsFacet";
import type { PrefixMapping                } from "../../lib/types/PrefixMapping";
import      { mapping                      } from "../helpers";

// The last link type has no emoji.
const MAPPINGS = [mapping("@", "🧑", "person"), mapping(">", "📌", "location"), mapping("x", "x", "same"), mapping("!", "", "none")];

/**
 * Returns an editor with the cursor at the given position, at the end by default.
 */
function createView(doc: string, cursor = doc.length, mappings = MAPPINGS): EditorView {
  const extensions = [CMLinkAliasReplacementPlugin, SLD_SettingsFacet.of(mappings)];
  return new EditorView({ state: EditorState.create({ doc, extensions, selection: { anchor: cursor } }) });
}

/**
 * Types a text at the cursor like a user and returns the text of the note afterwards.
 */
function type(view: EditorView, text: string): string {
  view.dispatch({ ...view.state.replaceSelection(text), userEvent: "input.type" });
  return textOf(view);
}

/**
 * Moves the cursor and returns the text of the note afterwards.
 */
function moveCursor(view: EditorView, anchor: number, head = anchor): string {
  view.dispatch({ selection: EditorSelection.single(anchor, head), userEvent: "select" });
  return textOf(view);
}

/**
 * Returns the text of the note; the plugin changes it after the update only.
 */
function textOf(view: EditorView): string {
  vi.runOnlyPendingTimers();
  return view.state.doc.toString();
}

describe("Running 05.cm/20.00.CMLinkAliasReplacementPlugin.test.ts", () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  describe("Testing the completion of a link", () => {
    test("replaces the prefix when the last bracket is typed", () => {
      expect(type(createView("See [[Anna|@Anna]"), "]")).toBe("See [[Anna|🧑Anna]]");
    });

    test("replaces the prefix of the completed link only", () => {
      expect(type(createView("[[Berlin|>Berlin]] [[Anna|@Anna]"), "]")).toBe("[[Berlin|>Berlin]] [[Anna|🧑Anna]]");
    });

    test("replaces the prefix of the inner link if links are nested", () => {
      expect(type(createView("[[Berlin|>Berlin [[Anna|@Anna]"), "]")).toBe("[[Berlin|>Berlin [[Anna|🧑Anna]]");
    });

    test("changes nothing while the note is not changed by typing", () => {
      const view = createView("[[Anna|@Anna]");
      view.dispatch({ changes: { from: 13, insert: "]" }, selection: { anchor: 14 } });

      expect(textOf(view)).toBe("[[Anna|@Anna]]");
    });

    test("changes nothing while a range is selected", () => {
      const view = createView("[[Anna|@Anna]");
      view.dispatch({ changes: { from: 13, insert: "]" }, selection: EditorSelection.single(12, 14), userEvent: "input.type" });

      expect(textOf(view)).toBe("[[Anna|@Anna]]");
    });

    test.each([
      ["a link that is not closed yet", "[[Anna|@Ann", "a"],
      ["brackets without a link", "Anna]", "]"],
      ["a link without an alias", "[[Anna]", "]"],
      ["an empty alias", "[[Anna|]", "]"],
      ["an alias without a prefix", "[[Anna|Anna]", "]"],
      ["a prefix in the middle of the alias", "[[Anna|Anna@home]", "]"],
      ["a link type without an emoji", "[[Anna|!Anna]", "]"],
      ["an alias that is the emoji already", "[[Anna|x]", "]"]
    ])("changes nothing for %s", (_name, before, typed) => {
      expect(type(createView(before), typed)).toBe(before + typed);
    });
  });

  describe("Testing leaving a link", () => {
    const doc = "See [[Anna|@Anna]] there";

    test("replaces the prefix when the cursor leaves the link to the right", () => {
      expect(moveCursor(createView(doc, 14), 22)).toBe("See [[Anna|🧑Anna]] there");
    });

    test("replaces the prefix when the cursor leaves the link to the left", () => {
      expect(moveCursor(createView(doc, 14), 1)).toBe("See [[Anna|🧑Anna]] there");
    });

    test.each([
      ["moves inside of the link", 14, 16],
      ["moves to the end of the link", 14, 18],
      ["stays where it is", 14, 14],
      ["was in front of the link", 1, 3],
      ["was behind the link", 20, 22]
    ])("changes nothing if the cursor %s", (_name, from, to) => {
      expect(moveCursor(createView(doc, from), to)).toBe(doc);
    });

    test("changes nothing if the cursor leaves a link that is not closed", () => {
      expect(moveCursor(createView("See [[Anna|@Anna", 14), 1)).toBe("See [[Anna|@Anna");
    });

    test("changes nothing if a range is selected", () => {
      expect(moveCursor(createView(doc, 14), 0, 22)).toBe(doc);
    });

    test("changes nothing if a range was selected", () => {
      const view = createView(doc, 14);
      moveCursor(view, 14, 16);

      expect(moveCursor(view, 22)).toBe(doc);
    });
  });

  describe("Testing link types that are not complete", () => {
    /**
     * Enters and leaves the link at the beginning of the text three times.
     */
    function leaveThreeTimes(doc: string, mappings: PrefixMapping[]): string {
      const view = createView(doc, 0, mappings);

      for (let i = 0; i < 3; i++) {
        moveCursor(view, 8);
        moveCursor(view, view.state.doc.length);
      }
      return textOf(view);
    }

    test.each([
      ["without a prefix", mapping("", "📌", "location")],
      ["without an emoji", mapping("@", "", "location")],
      ["without both", mapping("", "", "location")]
    ])("a link type %s changes nothing", (_name, incomplete) => {
      expect(leaveThreeTimes("[[Note|Bob]] there", [incomplete])).toBe("[[Note|Bob]] there");
      expect(leaveThreeTimes("[[Note|@Bob]] there", [incomplete])).toBe("[[Note|@Bob]] there");
    });

    test.each([
      ["without a prefix", mapping("", "📌", "location")],
      ["without an emoji", mapping(">", "", "location")]
    ])("a complete link type behind one %s still works", (_name, incomplete) => {
      expect(leaveThreeTimes("[[Note|@Bob]] there", [incomplete, mapping("@", "🧑", "person")])).toBe("[[Note|🧑Bob]] there");
    });
  });

  describe("Testing emojis that begin with a character that is a prefix", () => {
    test.each([
      ["of the same link type", [mapping("1", "1️⃣", "first")], "See [[Note|1Bob]]"],
      ["of another link type", [mapping("1", "📌", "location"), mapping("@", "1️⃣", "first")], "See [[Note|@Bob]]"]
    ])("the emoji is inserted once if the prefix is the one %s", (_name, mappings, doc) => {
      const view = createView(doc, 12, mappings);

      expect(moveCursor(view, 0)).toBe("See [[Note|1️⃣Bob]]");
      moveCursor(view, 12);
      expect(moveCursor(view, 0)).toBe("See [[Note|1️⃣Bob]]");
    });
  });
});
