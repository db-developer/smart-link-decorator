/**
 *  src/test/04.css/05.00.linkStyles.test.ts: ts-notes-smart-link-decorator
 *
 *  The CSS of the link types, generated from the settings.
 *
 *//*
 *  Issues:
 *  - #7 Use the ts-obsidian packages for settings, translations and logging
 *  - #8 Attach the styles without style elements
 *  - #28 Add file headers and doc comments to all source files
 *  - #35 A link type also styles the links of types whose name contains its own
 *
 *  © 2025 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import      { generateLinkCss } from "../../lib/css/linkStyles";
import type { PrefixMapping   } from "../../lib/types/PrefixMapping";
import      { defined,
              invalid,
              mapping         } from "../helpers";

/**
 *  Returns the CSS of one link type.
 *
 *  @param values - The values that differ from a neutral styling; invalid ones are
 *    possible.
 *
 *  @returns The generated CSS.
 *
 *  @issues #8
 */
function cssOf(values: Partial<Record<keyof PrefixMapping, unknown>>): string {
  return generateLinkCss([invalid<PrefixMapping>({ ...mapping("@", "🧑", "person"), ...values })]);
}

describe("Running 04.css/05.00.linkStyles.test.ts", () => {
  describe("Testing function generateLinkCss", () => {
    test("styles a link type in Live Preview and in the reading view, also under the mouse", () => {
      expect(cssOf({ color: "#ffb347", background: "#ffa500", backgroundOpacity: 15, underline: false })).toBe(`
.cm-s-obsidian .cm-hmd-internal-link.cm-link-alias [data-sld-type="person"] .cm-underline, span[data-sld-type="person"] a.internal-link {
  color: #ffb347;
  background-color: #ffa50026;
  border-radius: 11px;
  font-size: 14px;
  padding: 2px 7px 4px 7px;
  text-decoration: none !important;
}
.cm-s-obsidian .cm-hmd-internal-link.cm-link-alias [data-sld-type="person"] .cm-underline:hover, span[data-sld-type="person"] a.internal-link:hover {
  background-color: color-mix(in srgb, #ffa50026 70%, white);
  text-decoration: none !important;
}
`.trimStart());
    });

    describe("Testing the selectors with the structure Obsidian builds", () => {
      const editor  = (link: string): string => `<div class="cm-s-obsidian"><div class="cm-line"><span class="cm-hmd-internal-link cm-link-alias cm-list-1">${link}</span></div></div>`;
      const matches = (html: string, target: string): boolean[] => {
        const root = document.createElement("div");
        root.innerHTML = html;
        const link = defined(root.querySelector(target), target);

        // jsdom has no mouse, so the rule for a link under it is compared without its state
        return cssOf({}).split("\n").filter(line => line.endsWith("{")).map(line => link.matches(line.replace(/ \{$/, "").replaceAll(":hover", "")));
      };

      test.each([
        ["a link in Live Preview (1.15.1)", '<span data-sld-type="person"><span class="cm-underline">🧑Anna</span></span>'],
        ["a link to a missing note in Live Preview (1.15.1)", '<span data-sld-type="person"><span class="is-unresolved"><span class="cm-underline">🧑Anna</span></span></span>'],
        ["a link in Live Preview of older versions", '<span data-sld-type="person"><a class="cm-underline">🧑Anna</a></span>']
      ])("styles %s", (_name, link) => {
        expect(matches(editor(link), ".cm-underline")).toEqual([true, true]);
      });

      test("styles a link in the reading view", () => {
        expect(matches('<p><span data-sld-type="person"><a class="internal-link">🧑Anna</a></span></p>', "a")).toEqual([true, true]);
      });

      test.each([
        ["of another link type", editor('<span data-sld-type="location"><span class="cm-underline">📌Rom</span></span>')],
        ["of a link type whose name starts with this one", editor('<span data-sld-type="personal"><span class="cm-underline">📌Rom</span></span>')],
        ["of a link type whose name ends with this one", editor('<span data-sld-type="contact-person"><span class="cm-underline">📌Rom</span></span>')],
        ["of a link type whose name contains this one as a word", editor('<span data-sld-type="my person"><span class="cm-underline">📌Rom</span></span>')],
        ["without a link type", editor('<span class="cm-underline">Anna</span>')]
      ])("leaves a link %s as it is", (_name, html) => {
        expect(matches(html, ".cm-underline")).toEqual([false, false]);
      });
    });

    test("uses the colors of the theme with their opacity", () => {
      const css = cssOf({ color: "text-accent", colorOpacity: 50, background: "color-blue" });

      expect(css).toContain("  color: color-mix(in srgb, var(--text-accent) 50%, transparent);\n");
      expect(css).toContain("  background-color: var(--color-blue);\n");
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

      expect(css).toContain('span[data-sld-type="a\\22 ] { } */ b"] a.internal-link {');
      expect(css).not.toContain('a"]');
    });

    test.each(['a"b', "a] { } b", "*/ } /*", "my type", "a\\", "a\nb"])("keeps the rules of the other link types behind the name %j", linkType => {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(generateLinkCss([mapping("#", "🏷️", linkType), mapping("@", "🧑", "person")]));
      const rules = Array.from(sheet.cssRules).map(rule => rule.cssText);

      expect(rules).toHaveLength(4);
      expect(rules.slice(2)).toEqual([expect.stringContaining('"person"'), expect.stringContaining('"person"')]);
    });

    test.each(['a"b', "a] { } b", "*/ } /*", "my type", "a\\", "a\nb", "größe", "🧑"])("finds the links of a link type with the name %j", linkType => {
      const link = document.createElement("a");
      link.className = "internal-link";
      const type = document.createElement("span");
      type.setAttribute("data-sld-type", linkType);
      type.append(link);

      const sheet = new CSSStyleSheet();
      sheet.replaceSync(cssOf({ linkType }));
      const [rule] = Array.from(sheet.cssRules).filter(cssRule => cssRule instanceof CSSStyleRule);

      expect(link.matches(defined(rule, "the rule").selectorText)).toBe(true);
    });

    test("writes the rules of all link types in their order", () => {
      const css = generateLinkCss([mapping("@", "🧑", "person"), mapping(">", "📌", "my place")]);

      expect(css).toMatch(/"person"[^]*"my place"/);
      expect(css.match(/\{/g)).toHaveLength(4);
    });

    test.each([null, undefined, 7, {}, ""])("leaves out a link type whose name is %j", linkType => {
      expect(cssOf({ linkType })).toBe("");
    });

    test.each([null, undefined, 7, {}, [], [null, undefined, 7]])("returns no CSS for the link types %j", mappings => {
      expect(generateLinkCss(invalid<PrefixMapping[]>(mappings))).toBe("");
    });
  });
});
