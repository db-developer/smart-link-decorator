/**
 *  src/test/04.css/15.00.styles.test.ts: ts-notes-smart-link-decorator
 *
 *  The rules of `styles.css` that join the parts of an alias in Live Preview.
 *
 *//*
 *  Issues:
 *  - #45 An alias with several parts looks like several links in Live Preview
 *  - #48 Follow the recommendations of the review of the Obsidian directory
 *
 *  © 2025 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import { readFileSync } from "node:fs";

// Obsidian puts such an element in the place of the brackets and the target, which it hides.
const HIDDEN = '<img class="cm-widgetBuffer"><span contenteditable="false"></span><img class="cm-widgetBuffer">';
// A further "|" in the alias is hidden, but belongs to the link.
const PIPE   = `<span data-sld-type="person"><span class="is-unresolved">${HIDDEN}</span></span>`;

/**
 *  Returns a part of an alias as Obsidian shows it.
 *
 *  @param text - The text of the part.
 *  @param type - The link type; none for a link that belongs to no link type.
 *  @param cls - Further classes of the part.
 *
 *  @returns The HTML.
 *
 *  @issues #45
 */
function part(text: string, type = "person", cls = ""): string {
  const link = `<span class="is-unresolved"><span class="cm-underline">${text}</span></span>`;

  return `<span class="cm-hmd-internal-link cm-link-alias ${cls}">${type ? `<span data-sld-type="${type}">${link}</span>` : link}</span>`;
}

/**
 *  Returns an alias with several parts, with the element that the plugin puts around them.
 *
 *  @param parts - The HTML of the parts.
 *
 *  @returns The HTML.
 *
 *  @issues #48
 */
function alias(...parts: string[]): string {
  return `<span class="smartlink-parts">${parts.join("")}</span>`;
}

/**
 *  Returns the elements of a line for which a rule of `styles.css` sets a property.
 *
 *  @param html - The content of the line.
 *  @param property - The CSS property.
 *
 *  @returns The texts of the elements, in their order.
 *
 *  @issues #45
 */
function matched(html: string, property: string): (string | null)[] {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(readFileSync("styles.css", "utf8"));
  const selectors = Array.from(sheet.cssRules)
    .filter(rule => rule instanceof CSSStyleRule)
    .filter(rule => rule.style.getPropertyValue(property) !== "")
    .map(rule => rule.selectorText);

  const root = document.createElement("div");
  root.innerHTML = `<div class="cm-s-obsidian"><div class="cm-line">a ${HIDDEN}${html}${HIDDEN} b</div></div>`;
  return Array.from(root.querySelectorAll(selectors.join(", "))).map(element => element.textContent);
}

describe("Running 04.css/15.00.styles.test.ts", () => {
  describe("Testing the rules for an alias with several parts", () => {
    test.each([
      ["one part", part("🧑 Anna"), [], []],
      ["three parts", alias(part("🧑 Anna "), part("["), part("x] y")), ["🧑 Anna ", "["], ["[", "x] y"]],
      ["a hidden \"|\"", alias(part("🧑 Anna"), PIPE, part("x")), ["🧑 Anna"], ["x"]],
      ["a link behind it", part("🧑 Anna") + HIDDEN + HIDDEN + part("🧑 Bob"), [], []],
      ["a link behind it whose target has several parts", part("🧑 Anna") + HIDDEN + HIDDEN + PIPE + part("🧑 Bob"), [], []],
      ["two parts and such a link behind it", alias(part("a"), part("b")) + HIDDEN + HIDDEN + alias(part("c"), part("d")), ["a", "c"], ["b", "d"]],
      ["several parts, but no link type", part("Anna ", "") + part("[", "") + part("x] y", ""), [], []]
    ])("an alias with %s is round only at its ends", (_name, html, right, left) => {
      expect(matched(html, "border-top-right-radius")).toEqual(right);
      expect(matched(html, "border-bottom-right-radius")).toEqual(right);
      expect(matched(html, "padding-right")).toEqual(right);
      expect(matched(html, "border-top-left-radius")).toEqual(left);
      expect(matched(html, "border-bottom-left-radius")).toEqual(left);
      expect(matched(html, "padding-left")).toEqual(left);
    });

    test("a tag in the alias has no background of its own", () => {
      const tag = part("#tag", "person", "cm-hashtag");

      expect(matched(alias(part("🧑 Anna "), tag), "background-color")).toEqual(["#tag"]);
      expect(matched(part("Anna ", "") + part("#tag", "", "cm-hashtag"), "background-color")).toEqual([]);
      expect(matched('<span class="cm-hashtag">#tag</span>', "background-color")).toEqual([]);
    });
  });
});
