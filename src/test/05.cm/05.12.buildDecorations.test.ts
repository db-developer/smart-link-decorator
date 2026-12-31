/**
 *  src/test/05.cm/05.12.buildDecorations.test.ts: ts-notes-smart-link-decorator
 *
 *  A link is marked with the first link type that matches its alias.
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #2 A link type without a prefix inserts its emoji again and again
 *  - #10 Add ESLint and a type check
 *  - #11 Cover the suggester, the settings page and the alias replacement with tests
 *  - #12 Update the devDependencies and remove unused ones
 *  - #28 Add file headers and doc comments to all source files
 *  - #41 Links with brackets or a second "|" in the alias are not styled in Live Preview
 *
 *  © 2025 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import      { RangeSetBuilder } from "@codemirror/state";
import type { Decoration      } from "@codemirror/view";
import      { decorate        } from "../../lib/cm/buildDecorations";
import type { PrefixMapping   } from "../../lib/types/PrefixMapping";
import      { mapping,
              rangesOf        } from "../helpers";

/**
 *  Decorates the range from 0 to 10.
 *
 *  @param settings - The link types.
 *  @param attributes - Attributes that the decoration has already.
 *  @param alias - The alias of the link.
 *
 *  @returns The decorations.
 *
 *  @issues #11
 */
function decorateAlias(settings: PrefixMapping[], attributes: Record<string, string> | undefined, alias: string) {
  const builder = new RangeSetBuilder<Decoration>();

  decorate(builder, settings, attributes ? { attributes } : {}, alias, 0, 10);
  return rangesOf(builder.finish());
}

describe( "Running 05.cm/05.12.buildDecorations.test.ts", () => {

  describe("Testing function decorate", () => {

    test("decorate is defined and is a function", () => {
      expect(decorate).toBeDefined();
      expect(typeof decorate).toBe("function");
    });

    test("should add a decoration if the alias starts with a matching prefix", () => {
      expect(decorateAlias([mapping("test", "😊", "type1")], { class: "test-class" }, "test-alias"))
        .toEqual([{ from: 0, to: 10, attributes: { "class": "test-class", "data-sld-type": "type1" } }]);
    });

    test("should add a decoration if the alias starts with a matching emoji", () => {
      expect(decorateAlias([mapping("test", "😊", "type2")], { class: "test-class" }, "😊-alias"))
        .toEqual([{ from: 0, to: 10, attributes: { "class": "test-class", "data-sld-type": "type2" } }]);
    });

    test.each([" 😊-alias", "\u200B😊-alias"])("should ignore what cannot be seen in front of the emoji in %j", alias => {
      expect(decorateAlias([mapping("test", "😊", "type1")], undefined, alias))
        .toEqual([{ from: 0, to: 10, attributes: { "data-sld-type": "type1" } }]);
    });

    test("should not ignore a space in front of the prefix, which is not replaced then", () => {
      expect(decorateAlias([mapping("test", "😊", "type1")], undefined, " test-alias")).toEqual([]);
    });

    test("should add a decoration without further attributes", () => {
      expect(decorateAlias([mapping("test", "😊", "type1")], undefined, "test-alias"))
        .toEqual([{ from: 0, to: 10, attributes: { "data-sld-type": "type1" } }]);
    });

    test("should not add a decoration if the alias does not match any prefix or emoji", () => {
      expect(decorateAlias([mapping("other", "😊", "type3")], { class: "test-class" }, "no-match")).toEqual([]);
    });

    test("should handle multiple settings correctly", () => {
      const settings = [mapping("test1", "😊", "type1"), mapping("test2", "📌", "type2")];

      expect(decorateAlias(settings, { class: "test-class" }, "test2-alias"))
        .toEqual([{ from: 0, to: 10, attributes: { "class": "test-class", "data-sld-type": "type2" } }]);
    });

    test("should use the first of several matching settings only", () => {
      const settings = [mapping("test", "😊", "type1"), mapping("test", "📌", "type2")];

      expect(decorateAlias(settings, { class: "test-class" }, "test-alias"))
        .toEqual([{ from: 0, to: 10, attributes: { "class": "test-class", "data-sld-type": "type1" } }]);
    });

    test.each([
      ["prefix", mapping("", "📌", "type1")],
      ["emoji", mapping(">", "", "type1")]
    ])("should not match an empty %s", (_name, incomplete) => {
      expect(decorateAlias([incomplete], undefined, "@-alias")).toEqual([]);
      expect(decorateAlias([incomplete, mapping("@", "🧑", "type2")], undefined, "@-alias"))
        .toEqual([{ from: 0, to: 10, attributes: { "data-sld-type": "type2" } }]);
    });

    test("should override attributes correctly", () => {
      const attributes = { "class": "test-class", "data-sld-type": "old-type" };

      expect(decorateAlias([mapping("test", "😊", "type1")], attributes, "test-alias"))
        .toEqual([{ from: 0, to: 10, attributes: { "class": "test-class", "data-sld-type": "type1" } }]);
    });

  });
});
