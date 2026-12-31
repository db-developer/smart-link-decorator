import type { RangeSetBuilder } from "@codemirror/state";
import type { Decoration      } from "@codemirror/view";
import      { decorate        } from "../../lib/cm/buildDecorations";
import type { PrefixMapping   } from "../../lib/types/PrefixMapping";
import      { invalid         } from "../helpers";

/**
 * Returns a link type with a neutral styling.
 */
function mapping(prefix: string, emoji: string, linkType: string): PrefixMapping {
  return { prefix, emoji, linkType, color: "#000000", background: "#ffffff", backgroundAlpha: 1, underline: false };
}

// Mock RangeSetBuilder and Decoration
vi.mock("@codemirror/state", () => {
  class MockRangeSetBuilder {
    add = vi.fn().mockReturnThis();
  }
  const mockFacet = {
    define: vi.fn(),
  };
  return {
    RangeSetBuilder: MockRangeSetBuilder,
    Facet: mockFacet
  };
});

vi.mock("@codemirror/view", () => {
  const mockDecoration = {
    mark: vi.fn((spec: unknown) => spec),
  };
  const mockViewPlugin = {
    fromClass: vi.fn(),
  };
  return {
    Decoration: mockDecoration,
    ViewPlugin: mockViewPlugin,
  };
});

describe( "Running 05.cm/05.12.buildDecorations.test.ts", () => {

  describe("Testing function decorate", () => {

    test("decorate is defined and is a function", () => {
      expect(decorate).toBeDefined();
      expect(typeof decorate).toBe("function");
    });

    test("should add a decoration if the alias starts with a matching prefix", () => {
      const builder = { add: vi.fn() };
      const settings = [mapping("test", "", "type1")];
      const spec = { attributes: { class: "test-class" } };
      const alias = "test-alias";
      const startFrom = 0;
      const endTo = 10;

      decorate(invalid<RangeSetBuilder<Decoration>>(builder), settings, spec, alias, startFrom, endTo);

      expect(builder.add).toHaveBeenCalledWith(
        startFrom,
        endTo,
        expect.objectContaining({
          attributes: { class: "test-class", "data-sld-type": "type1" },
        })
      );
    });

    test("should add a decoration if the alias starts with a matching emoji", () => {
      const builder = { add: vi.fn() };
      const settings = [mapping("", "😊", "type2")];
      const spec = { attributes: { class: "test-class" } };
      const alias = "😊-alias";
      const startFrom = 0;
      const endTo = 10;

      decorate(invalid<RangeSetBuilder<Decoration>>(builder), settings, spec, alias, startFrom, endTo);

      expect(builder.add).toHaveBeenCalledWith(
        startFrom,
        endTo,
        expect.objectContaining({
          attributes: { class: "test-class", "data-sld-type": "type2" },
        })
      );
    });

    test("should not add a decoration if the alias does not match any prefix or emoji", () => {
      const builder = { add: vi.fn() };
      const settings = [mapping("other", "😊", "type3")];
      const spec = { attributes: { class: "test-class" } };
      const alias = "no-match";
      const startFrom = 0;
      const endTo = 10;

      decorate(invalid<RangeSetBuilder<Decoration>>(builder), settings, spec, alias, startFrom, endTo);

      expect(builder.add).not.toHaveBeenCalled();
    });

    test("should handle multiple settings correctly", () => {
      const builder = { add: vi.fn() };
      const settings = [
        mapping("test1", "", "type1"),
        mapping("test2", "", "type2"),
      ];
      const spec = { attributes: { class: "test-class" } };
      const alias = "test1-alias";
      const startFrom = 0;
      const endTo = 10;

      decorate(invalid<RangeSetBuilder<Decoration>>(builder), settings, spec, alias, startFrom, endTo);

      expect(builder.add).toHaveBeenCalledWith(
        startFrom,
        endTo,
        expect.objectContaining({
          attributes: { class: "test-class", "data-sld-type": "type1" },
        })
      );
    });

    test("should override attributes correctly", () => {
      const builder = { add: vi.fn() };
      const settings = [mapping("test", "", "type1")];
      const spec = { attributes: { class: "test-class", "data-sld-type": "old-type" } };
      const alias = "test-alias";
      const startFrom = 0;
      const endTo = 10;

      decorate(invalid<RangeSetBuilder<Decoration>>(builder), settings, spec, alias, startFrom, endTo);

      expect(builder.add).toHaveBeenCalledWith(
        startFrom,
        endTo,
        expect.objectContaining({
          attributes: { class: "test-class", "data-sld-type": "type1" },
        })
      );
    });

  });
});