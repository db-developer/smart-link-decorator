/**
 *  src/test/05.cm/01.00.SettingsFacet.test.ts: ts-notes-smart-link-decorator
 *
 *  The link types of all extensions become one list.
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #7 Use the ts-obsidian packages for settings, translations and logging
 *  - #10 Add ESLint and a type check
 *  - #28 Add file headers and doc comments to all source files
 *  - #33 Only one of several link types without a prefix is styled in Live Preview
 *
 *  © 2025 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import      { EditorState       } from "@codemirror/state";
import      { SLD_SettingsFacet } from "../../lib/cm/SettingsFacet";
import type { PrefixMapping     } from "../../lib/types/PrefixMapping";
import      { defined,
              mapping           } from "../helpers";

/**
 *  Returns the link types that apply in an editor.
 *
 *  @param state - The state of the editor.
 *
 *  @returns The link types.
 *
 *  @issues none (initial implementation)
 */
function getFacetValue(state: EditorState): PrefixMapping[] {
  return state.facet(SLD_SettingsFacet);
}

describe( "Running 05.cm/01.00.SettingsFacet.test.ts", () => {
  describe("Testing SettingsFacet", () => {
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

      // There is only one entry for the prefix ">".
      expect(result).toHaveLength(1);

      // The last contribution wins.
      expect(result[0]).toEqual(second[0]);
    });

    test("keeps all link types without a prefix", () => {
      const mappings = [mapping("", "🧑", "person"), mapping("@", "📌", "location"), mapping("", "💼", "client")];
      const state    = EditorState.create({ extensions: [SLD_SettingsFacet.of(mappings)] });

      expect(getFacetValue(state)).toEqual(mappings);
    });
  });
});
