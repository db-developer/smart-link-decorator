import      { EditorState       } from "@codemirror/state";
import      { SLD_SettingsFacet } from "../../lib/cm/SettingsFacet";
import type { PrefixMapping     } from "../../lib/types/PrefixMapping";
import      { defined           } from "../helpers";

/**
 * Helper function to read the facet value from an EditorState.
 */
function getFacetValue(state: EditorState): PrefixMapping[] {
  return state.facet(SLD_SettingsFacet);
}

describe( "Running 05.cm/01.00.SettingsFacet.test.ts", () => {
  /**
   * Testing SettingsFacet
   */
  describe("Testing SettingsFacet", () => {
    /*
    test("buildLinkDecorations is defined and is a function", () => {
      expect(buildLinkDecorations).toBeDefined();
      expect(typeof buildLinkDecorations).toBe("function");
    });
    */

    test("returns an empty array when no extensions contribute", () => {
      const state = EditorState.create();
      expect(getFacetValue(state)).toEqual([]);
    });

    test("returns the same array when a single extension contributes", () => {
      const mappings: PrefixMapping[] = [
        { prefix: ">", emoji: "📍", linkType: "location", color: "#000000", colorOpacity: 100, background: "#ffffff", backgroundOpacity: 100, underline: false }
      ];

      const state = EditorState.create({
        extensions: [SLD_SettingsFacet.of(mappings)]
      });

      expect(getFacetValue(state)).toEqual(mappings);
    });

    test("flattens multiple PrefixMapping arrays from different extensions", () => {
      const first: PrefixMapping[] = [
        { prefix: ">", emoji: "📍", linkType: "location", color: "#000000", colorOpacity: 100, background: "#ffffff", backgroundOpacity: 100, underline: false }
      ];

      const second: PrefixMapping[] = [
        { prefix: "@", emoji: "👤", linkType: "person", color: "#111111", colorOpacity: 100, background: "#eeeeee", backgroundOpacity: 80, underline: true }
      ];

      const state = EditorState.create({
        extensions: [SLD_SettingsFacet.of(first), SLD_SettingsFacet.of(second)]
      });

      expect(getFacetValue(state)).toEqual([...first, ...second]);
    });

    test("preserves the contribution order of extensions", () => {
      const first: PrefixMapping[] = [
        { prefix: "A", emoji: "🅰️", linkType: "a", color: "#000000", colorOpacity: 100, background: "#ffffff", backgroundOpacity: 100, underline: false }
      ];

      const second: PrefixMapping[] = [
        { prefix: "B", emoji: "🅱️", linkType: "b", color: "#000000", colorOpacity: 100, background: "#ffffff", backgroundOpacity: 100, underline: false }
      ];

      const state = EditorState.create({
        extensions: [SLD_SettingsFacet.of(first), SLD_SettingsFacet.of(second)]
      });

      const result = getFacetValue(state);

      expect(defined(result[0], "the first mapping").prefix).toBe("A");
      expect(defined(result[1], "the second mapping").prefix).toBe("B");
    });

    test("keeps only the last PrefixMapping when multiple entries share the same prefix", () => {
      const first: PrefixMapping[] = [
        { prefix: ">", emoji: "📍", linkType: "location", color: "#000000", colorOpacity: 100, background: "#ffffff", backgroundOpacity: 100, underline: false }
      ];

      const second: PrefixMapping[] = [
        { prefix: ">", emoji: "🧭", linkType: "navigation", color: "#ff0000", colorOpacity: 100, background: "#000000", backgroundOpacity: 50, underline: true }
      ];

      const state = EditorState.create({
        extensions: [SLD_SettingsFacet.of(first), SLD_SettingsFacet.of(second)]
      });

      const result = getFacetValue(state);

      // Expect only one entry for the prefix ">"
      expect(result).toHaveLength(1);

      // Expect the last contribution to win
      expect(result[0]).toEqual(second[0]);
    });
  });
});
