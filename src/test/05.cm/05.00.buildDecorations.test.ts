/**
 *  src/test/05.cm/05.00.buildDecorations.test.ts: ts-notes-smart-link-decorator
 *
 *  Every link in an editor is marked with its link type.
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #10 Add ESLint and a type check
 *  - #11 Cover the suggester, the settings page and the alias replacement with tests
 *  - #28 Add file headers and doc comments to all source files
 *  - #41 Links with brackets or a second "|" in the alias are not styled in Live Preview
 *  - #43 Links whose target contains a tag or "*" are not styled in Live Preview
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
import { EditorState          } from "@codemirror/state";
import { EditorView           } from "@codemirror/view";
import { buildAliasDecorations,
         buildLinkDecorations } from "../../lib/cm/buildDecorations";
import { wikilinks            } from "../__mocks__/wikilinks";
import { mapping,
         rangesOf             } from "../helpers";

// Two links with a link type and one without.
const TEXT = `
This is some text with an internal link [[TestPrefix|📌 Foo]] inside.
Another link [[#Tag|🔖 Bar]] here, and [[Other|Baz]] without a link type.
`;

/**
 *  Returns an editor with the given text.
 *
 *  @param doc - The text of the note.
 *
 *  @returns The editor.
 *
 *  @issues #11
 */
function createView(doc: string): EditorView {
  return new EditorView({ state: EditorState.create({ doc, extensions: [wikilinks] }) });
}

describe( "Running 05.cm/05.00.buildDecorations.test.ts", () => {
  describe("Testing function buildLinkDecorations", () => {
    const mappings = [mapping("@", "📌", "internal"), mapping("#", "🔖", "tag")];

    test("buildLinkDecorations is defined and is a function", () => {
      expect(buildLinkDecorations).toBeDefined();
      expect(typeof buildLinkDecorations).toBe("function");
    });

    test("returns a DecorationSet with the correct data-sld-type for internal links", () => {
      const types = rangesOf(buildLinkDecorations(createView(TEXT), mappings))
                      .map(range => range.attributes["data-sld-type"]);

      expect(types).toEqual(["internal", "tag"]);
    });

    test("returns an empty DecorationSet if no internal links are present", () => {
      expect(buildLinkDecorations(createView("Just some text without links."), mappings).size).toBe(0);
    });

    test("returns an empty DecorationSet if there are no link types", () => {
      expect(buildLinkDecorations(createView(TEXT), []).size).toBe(0);
    });

    test.each([
      "[[Test|📌 Foo [bar] baz]]",
      "[[Test|📌 a] b]]",
      "[[Test|📌 Foo|bar]]",
      "[[Test| 📌 Foo]]",
      "[[Test|\u200B📌 Foo]]",
      "[[Test\\|📌 Foo]]",
      "[[Test\\|📌 Foo [bar] baz]]"
    ])("marks the whole link %j", link => {
      expect(rangesOf(buildLinkDecorations(createView(`a ${link} b`), mappings)))
        .toEqual([{ from: 2, to: 2 + link.length, attributes: { "data-sld-type": "internal" } }]);
    });

    test("does not mark a link around another link", () => {
      expect(buildLinkDecorations(createView("[[Test|📌 Foo [[Bar]]]]"), mappings).size).toBe(0);
    });

    test("decorations cover correct ranges in document", () => {
      const link = "[[Test|📌 Foo]]";
      const doc  = `Link: ${link} in text.`;
      const from = doc.indexOf(link);

      expect(rangesOf(buildLinkDecorations(createView(doc), mappings)))
        .toEqual([{ from, to: from + link.length, attributes: { "data-sld-type": "internal" } }]);
    });
  });

  describe("Testing function buildAliasDecorations", () => {
    const mappings = [mapping("@", "📌", "internal")];

    /**
     *  Returns the texts that get a decoration.
     *
     *  @param doc - The text of the note.
     *
     *  @returns The texts, in their order.
     *
     *  @issues #48
     */
    const decorated = (doc: string): string[] => {
      const view = createView(doc);
      return rangesOf(buildAliasDecorations(view, buildLinkDecorations(view, mappings)))
               .map(({ from, to }) => doc.slice(from, to));
    };

    test.each([
      ["an alias with one part", "a [[Test|📌 Foo]] b", []],
      ["brackets", "a [[Test|📌 Foo [bar] baz]] b", ["📌 Foo [bar] baz"]],
      ["a further \"|\"", "a [[Test|📌 Foo|bar]] b", ["📌 Foo|bar"]],
      ["a \"|\" at the end", "a [[Test|📌 Foo|]] b", []],
      ["brackets and a \"|\" at the end", "a [[Test|📌 Foo [bar]|]] b", ["📌 Foo [bar]"]],
      ["a link in a table", "| [[Test\\|📌 Foo [bar] baz]] |", ["📌 Foo [bar] baz"]],
      ["links next to each other", "[[Test|📌 a [b]]][[Test|📌 c]][[Test|📌 d [e] f]]", ["📌 a [b", "📌 d [e] f"]],
      ["no link type", "a [[Test|Foo [bar] baz]] b", []],
      ["no link", "just text", []]
    ])("decorates only an alias with several parts: %s", (_name, doc, expected) => {
      expect(decorated(doc)).toEqual(expected);
    });
  });
});
