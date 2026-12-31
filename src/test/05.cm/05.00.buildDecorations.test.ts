import { EditorState          } from "@codemirror/state";
import { EditorView           } from "@codemirror/view";
import { buildLinkDecorations } from "../../lib/cm/buildDecorations";
import { wikilinks            } from "../__mocks__/wikilinks";
import { mapping,
         rangesOf             } from "../helpers";

const TEXT = `
This is some text with an internal link [[TestPrefix|📌 Foo]] inside.
Another link [[#Tag|🔖 Bar]] here, and [[Other|Baz]] without a link type.
`;

/**
 * Returns an editor with the given text.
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

    test("decorations cover correct ranges in document", () => {
      const link = "[[Test|📌 Foo]]";
      const doc  = `Link: ${link} in text.`;
      const from = doc.indexOf(link);

      expect(rangesOf(buildLinkDecorations(createView(doc), mappings)))
        .toEqual([{ from, to: from + link.length, attributes: { "data-sld-type": "internal" } }]);
    });
  });
});
