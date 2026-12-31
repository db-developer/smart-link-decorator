/**
 *  src/test/05.cm/05.14.buildDecorations.test.ts: ts-notes-smart-link-decorator
 *
 *  All links with an alias are found, in the order of the text.
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #10 Add ESLint and a type check
 *  - #11 Cover the suggester, the settings page and the alias replacement with tests
 *  - #12 Update the devDependencies and remove unused ones
 *  - #28 Add file headers and doc comments to all source files
 *  - #41 Links with brackets or a second "|" in the alias are not styled in Live Preview
 *  - #43 Links whose target contains a tag or "*" are not styled in Live Preview
 *
 *  © 2025 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import { syntaxTree    } from "@codemirror/language";
import { EditorState   } from "@codemirror/state";
import { EditorView    } from "@codemirror/view";
import { findWikiLinks } from "../../lib/cm/buildDecorations";
import { wikilinks     } from "../__mocks__/wikilinks";

/**
 *  Looks for links in a text.
 *
 *  @param doc - The text of the note.
 *
 *  @returns The arguments of all calls of the callback.
 *
 *  @issues #11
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

    test("should call callback for links with brackets and \"|\" in the alias", () => {
      expect(findIn("[[a|b [c] d]] [[e|f|g]]")).toEqual([
        [0, 13, "a", "b [c] d"],
        [14, 23, "e", "f|g"]
      ]);
    });

    test("should call callback for the links of a table", () => {
      expect(findIn("| [[a\\|b]] | [[c\\|d]] |")).toEqual([
        [2, 10, "a", "b"],
        [13, 21, "c", "d"]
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
