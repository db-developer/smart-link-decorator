/**
 *  src/test/04.css/05.00.linkStyles.test.ts: ts-notes-smart-link-decorator
 *
 *  The CSS of the link types, generated from the settings.
 *
 *//*
 *  Issues:
 *  - #8 Attach the styles without style elements
 *
 *  © 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import      { generateLinkCss } from "../../lib/css/linkStyles";
import type { PrefixMapping   } from "../../lib/types/PrefixMapping";
import      { invalid,
              mapping         } from "../helpers";

/**
 *  Returns the CSS of the link type "person" with the given values.
 */
function cssOf(values: Partial<Record<keyof PrefixMapping, unknown>>): string {
  return generateLinkCss([invalid<PrefixMapping>({ ...mapping("@", "🧑", "person"), ...values })]);
}

describe("Running 04.css/05.00.linkStyles.test.ts", () => {
  describe("Testing function generateLinkCss", () => {
    test("styles a link type in Live Preview and in the reading view, also under the mouse", () => {
      expect(cssOf({ color: "#ffb347", background: "rgba(255,165,0,0.15)", underline: false })).toBe(`
.cm-s-obsidian span.cm-hmd-internal-link.cm-link-alias [data-sld-type*="person"] > a.cm-underline, span[data-sld-type*="person"] a.internal-link {
  color: #ffb347;
  background-color: rgba(255,165,0,0.15);
  border-radius: 11px;
  font-size: 14px;
  padding: 2px 7px 4px 7px;
  text-decoration: none !important;
}
.cm-s-obsidian span.cm-hmd-internal-link.cm-link-alias [data-sld-type*="person"] > a.cm-underline:hover, span[data-sld-type*="person"] a.internal-link:hover {
  background-color: color-mix(in srgb, rgba(255,165,0,0.15) 70%, white);
  text-decoration: none !important;
}
`.trimStart());
    });

    test("underlines the links of a link type", () => {
      expect(cssOf({ underline: true }).match(/text-decoration: underline !important/g)).toHaveLength(2);
    });

    test.each(["", "red; } body { display: none", null, undefined])("leaves out the colors if they are %j", value => {
      const css = cssOf({ color: value, background: value });

      expect(css).not.toContain("color");
      expect(css).toContain("border-radius");
    });

    test("escapes the name of a link type", () => {
      const css = cssOf({ linkType: 'a"] { } */ b' });

      expect(css).toContain('span[data-sld-type*="a\\22 ] { } */ b"] a.internal-link {');
      expect(css).not.toContain('a"]');
    });

    test.each(['a"b', "a] { } b", "*/ } /*", "my type", "a\\", "a\nb"])("keeps the rules of the other link types behind the name %j", linkType => {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(generateLinkCss([mapping("#", "🏷️", linkType), mapping("@", "🧑", "person")]));
      const rules = Array.from(sheet.cssRules).map(rule => rule.cssText);

      expect(rules).toHaveLength(4);
      expect(rules.slice(2)).toEqual([expect.stringContaining('"person"'), expect.stringContaining('"person"')]);
    });

    test("writes the rules of all link types in their order", () => {
      const css = generateLinkCss([mapping("@", "🧑", "person"), mapping(">", "📌", "my place")]);

      expect(css).toMatch(/"person"[^]*"my place"/);
      expect(css.match(/\{/g)).toHaveLength(4);
    });

    test.each([null, undefined, 7, {}])("leaves out a link type whose name is %s", linkType => {
      expect(cssOf({ linkType })).toBe("");
    });

    test.each([null, undefined, 7, {}, [], [null, undefined, 7]])("returns no CSS for the link types %j", mappings => {
      expect(generateLinkCss(invalid<PrefixMapping[]>(mappings))).toBe("");
    });
  });
});
