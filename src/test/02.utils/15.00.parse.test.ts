/**
 *  src/test/02.utils/15.00.parse.test.ts: ts-notes-smart-link-decorator
 *
 *  The text of a link is split into its target and its alias.
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #10 Add ESLint and a type check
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
import { parseWikiLink } from "../../lib/utils/parse";

describe( "Running 02.utils/15.00.parse.test.ts", () => {
  describe("Testing function parseWikiLink", () => {
    test("parseWikiLink is defined and is a function", () => {
      expect(parseWikiLink).toBeDefined();
      expect(typeof parseWikiLink).toBe("function");
    });

    test("parses a normal link with prefix and alias", () => {
      const link = "[[InhaltA|InhaltB]]";
      const result = parseWikiLink(link);
      expect(result).toEqual(["InhaltA", "InhaltB"]);
    });

    test("parses a link with empty prefix", () => {
      const link = "[[|NurAlias]]";
      const result = parseWikiLink(link);
      expect(result).toEqual(["", "NurAlias"]);
    });

    test("parses a link with empty alias", () => {
      const link = "[[NurPrefix|]]";
      const result = parseWikiLink(link);
      expect(result).toEqual(["NurPrefix", ""]);
    });

    test("parses a link with both parts empty", () => {
      const link = "[[|]]";
      const result = parseWikiLink(link);
      expect(result).toEqual(["", ""]);
    });

    test("returns empty strings for invalid input (no brackets)", () => {
      const link = "InhaltA|InhaltB";
      const result = parseWikiLink(link);
      expect(result).toEqual(["", ""]);
    });

    test("returns empty strings for invalid input (missing pipe)", () => {
      const link = "[[NurPrefix]]";
      const result = parseWikiLink(link);
      expect(result).toEqual(["", ""]);
    });

    test("returns empty strings for malformed brackets", () => {
      const link = "[[NurPrefix|Alias]";
      const result = parseWikiLink(link);
      expect(result).toEqual(["", ""]);
    });

    test("keeps whitespace around prefix and alias", () => {
      const link = "[[  A  |  B  ]]";
      const result = parseWikiLink(link);
      expect(result).toEqual(["  A  ", "  B  "]);
    });

    test("handles special characters inside parts", () => {
      const link = "[[Teil-1_äöü|Alias/ß+]]";
      const result = parseWikiLink(link);
      expect(result).toEqual(["Teil-1_äöü", "Alias/ß+"]);
    });

    test.each([
      ["[[A|B|C]]", "B|C"],
      ["[[A|B] C]]", "B] C"],
      ["[[A|B [C] D]]", "B [C] D"],
      ["[[A|B [C]]", "B [C"]
    ])("keeps brackets and \"|\" in the alias of %j", (link, alias) => {
      expect(parseWikiLink(link)).toEqual(["A", alias]);
    });

    test("does not count the backslash in front of the \"|\" in a table as a part of the target", () => {
      expect(parseWikiLink("[[A\\|B]]")).toEqual(["A", "B"]);
      expect(parseWikiLink("[[\\|B]]")).toEqual(["", "B"]);
    });

    test("does not match text behind the first closing brackets", () => {
      expect(parseWikiLink("[[A|B]] C]]")).toEqual(["", ""]);
    });

    test("does not match nested brackets inside parts", () => {
      const link = "[[A|B[[C]]]]";
      const result = parseWikiLink(link);
      // Only [[target|alias]] is supported.
      expect(result).toEqual(["", ""]);
    });
  });
});