import { syntaxTree    } from "@codemirror/language";
import { EditorState   } from "@codemirror/state";
import { EditorView    } from "@codemirror/view";
import { findWikiLinks } from "../../lib/cm/buildDecorations";
import { wikilinks     } from "../__mocks__/wikilinks";

/**
 * Returns the arguments of all calls of the callback for the given text.
 */
function findIn(doc: string): unknown[][] {
  const view     = new EditorView({ state: EditorState.create({ doc, extensions: [wikilinks] }) });
  const callback = vi.fn();

  findWikiLinks(view, syntaxTree(view.state).cursor(), callback);
  return callback.mock.calls;
}

describe( "Running 05.cm/05.14.buildDecorations.test.ts", () => {

  describe("Testing function findWikiLinks", () => {

    test("findWikiLinks is defined and is a function", () => {
      expect(findWikiLinks).toBeDefined();
      expect(typeof findWikiLinks).toBe("function");
    });

    test("should call callback for a valid wiki link", () => {
      expect(findIn("[[link|Alias]]")).toEqual([[0, 14, "link", "Alias"]]);
    });

    test("should call callback for every link of a text, in their order", () => {
      expect(findIn("a [[b|c]]\n[[d|e]][[f|g]]")).toEqual([
        [2, 9, "b", "c"],
        [10, 17, "d", "e"],
        [17, 24, "f", "g"]
      ]);
    });

    test.each([
      ["a text without a link", "just text"],
      ["a link without an alias", "[[link]]"],
      ["a link that is not closed", "[[link|Alias"],
      ["an empty text", ""]
    ])("should not call callback for %s", (_name, doc) => {
      expect(findIn(doc)).toEqual([]);
    });
  });
});
