/**
 *  src/test/05.cm/20.00.CMLinkAliasReplacementPlugin.test.ts: ts-notes-smart-link-decorator
 *
 *  The prefix of an alias becomes the emoji when a link is completed or left.
 *
 *//*
 *  Issues:
 *  - #2 A link type without a prefix inserts its emoji again and again
 *  - #3 The cursor lands before the last bracket after a link is completed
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
 *  Returns an editor with the plugin.
 *
 *  @param doc - The text of the note.
 *  @param cursor - The position of the cursor, by default the end.
 *  @param mappings - The link types.
 *
 *  @returns The editor.
 *
 *  @issues #2
 */
function createView(doc: string, cursor = doc.length, mappings = MAPPINGS): EditorView {
  const extensions = [CMLinkAliasReplacementPlugin, SLD_SettingsFacet.of(mappings)];
  return new EditorView({ state: EditorState.create({ doc, extensions, selection: { anchor: cursor } }) });
}

/**
 *  Types a text at the cursor like a user.
 *
 *  @param view - The editor.
 *  @param text - The text to type.
 *
 *  @returns The text of the note afterwards.
 *
 *  @issues #11
 */
function type(view: EditorView, text: string): string {
  view.dispatch({ ...view.state.replaceSelection(text), userEvent: "input.type" });
  return textOf(view);
}

/**
 *  Moves the cursor, or selects text.
 *
 *  @param view - The editor.
 *  @param anchor - The new position, or the start of the selection.
 *  @param head - The end of the selection, by default the same position.
 *
 *  @returns The text of the note afterwards.
 *
 *  @issues #11
 */
function moveCursor(view: EditorView, anchor: number, head = anchor): string {
  view.dispatch({ selection: EditorSelection.single(anchor, head), userEvent: "select" });
  return textOf(view);
}

/**
 *  Returns the text of the note. The plugin changes it only after the update of the
 *  editor, so the timers run first.
 *
 *  @param view - The editor.
 *
 *  @returns The text of the note.
 *
 *  @issues #11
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

  describe("Testing the place of the cursor", () => {
    const EMOJIS = [["one unit", "★"], ["two units", "🧑"], ["several units", "👨‍👩‍👧"]] as const;

    /**
     *  Returns the text of the note with the mark "‖" at the cursor.
     *
     *  @param view - The editor.
     *
     *  @returns The text with the mark.
     *
     *  @issues #3
     */
    function withCursor(view: EditorView): string {
      const text = textOf(view);
      const { head } = view.state.selection.main;
      return `${text.slice(0, head)}‖${text.slice(head)}`;
    }

    describe.each(EMOJIS)("with an emoji of %s", (_name, emoji) => {
      const mappings = [mapping("@", emoji, "person")];

      test.each([
        ["at the end of a line", ""],
        ["in the middle of a text", " there"]
      ])("stays behind a link that is completed %s", (_place, after) => {
        const before = "See [[Anna|@Anna]";
        const view   = createView(before + after, before.length, mappings);
        type(view, "]");

        expect(withCursor(view)).toBe(`See [[Anna|${emoji}Anna]]‖${after}`);
      });

      test("keeps its place if it leaves the link to the right", () => {
        const view = createView("See [[Anna|@Anna]] there", 14, mappings);
        moveCursor(view, 21);

        expect(withCursor(view)).toBe(`See [[Anna|${emoji}Anna]] th‖ere`);
      });

      test("keeps its place if it leaves the link to the left", () => {
        const view = createView("See [[Anna|@Anna]] there", 14, mappings);
        moveCursor(view, 2);

        expect(withCursor(view)).toBe(`Se‖e [[Anna|${emoji}Anna]] there`);
      });
    });

    test("text typed behind the link before the prefix is replaced stays complete", () => {
      const view = createView("See [[Anna|@Anna]");
      for (const text of ["]", ",", " "]) view.dispatch({ ...view.state.replaceSelection(text), userEvent: "input.type" });

      expect(withCursor(view)).toBe("See [[Anna|🧑Anna]], ‖");
    });
  });

  describe("Testing changes of the note before the prefix is replaced", () => {
    /**
     *  Completes the link and changes the note at once, before the prefix is replaced.
     *
     *  @param from - The start of the changed text.
     *  @param to - The end of the changed text.
     *  @param insert - The new text.
     *
     *  @returns The text of the note afterwards.
     *
     *  @issues #3
     */
    function completeAndChange(from: number, to: number, insert: string): string {
      const view = createView("See [[Anna|@Anna]");
      view.dispatch({ ...view.state.replaceSelection("]"), userEvent: "input.type" });
      view.dispatch({ changes: { from, to, insert } });
      return textOf(view);
    }

    test.each([
      ["text in front of the link", 0, 3, "Look at", "Look at [[Anna|🧑Anna]]"],
      ["text directly in front of the link", 4, 4, "also ", "See also [[Anna|🧑Anna]]"],
      ["the name of the note", 6, 10, "Annabel", "See [[Annabel|🧑Anna]]"],
      ["the prefix, which is removed", 11, 12, "", "See [[Anna|Anna]]"],
      ["the prefix of another link type", 11, 12, ">", "See [[Anna|📌Anna]]"],
      ["the whole link, which is removed", 4, 18, "", "See "]
    ])("changes %s", (_name, from, to, insert, expected) => {
      expect(completeAndChange(from, to, insert)).toBe(expected);
    });

    test("replaces the prefix once if one update consists of several inputs", () => {
      const view   = createView("See [[Anna|@Anna");
      const first  = view.state.update({ ...view.state.replaceSelection("]"), userEvent: "input.type" });
      const second = first.state.update({ ...first.state.replaceSelection("]"), userEvent: "input.type" });
      view.dispatch([first, second]);

      expect(textOf(view)).toBe("See [[Anna|🧑Anna]]");
    });

    test("changes nothing if the editor has been closed", () => {
      const view = createView("See [[Anna|@Anna]");
      view.dispatch({ ...view.state.replaceSelection("]"), userEvent: "input.type" });
      view.destroy();

      expect(textOf(view)).toBe("See [[Anna|@Anna]]");
    });
  });

  describe("Testing link types that are not complete", () => {
    /**
     *  Enters and leaves the link at the beginning of the text three times.
     *
     *  @param doc - The text of the note.
     *  @param mappings - The link types.
     *
     *  @returns The text of the note afterwards.
     *
     *  @issues #2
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
