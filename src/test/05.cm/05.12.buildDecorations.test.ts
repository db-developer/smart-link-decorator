import      { RangeSetBuilder } from "@codemirror/state";
import type { Decoration      } from "@codemirror/view";
import      { decorate        } from "../../lib/cm/buildDecorations";
import type { PrefixMapping   } from "../../lib/types/PrefixMapping";
import      { mapping,
              rangesOf        } from "../helpers";

/**
 * Decorates the range from 0 to 10 and returns the decorations.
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
