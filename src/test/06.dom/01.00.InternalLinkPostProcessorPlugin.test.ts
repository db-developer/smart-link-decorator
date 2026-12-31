/**
 *  src/test/06.dom/01.00.InternalLinkPostProcessorPlugin.test.ts: ts-notes-smart-link-decorator
 *
 *  Links in the reading view get the link type of their emoji.
 *
 *//*
 *  Issues:
 *  - #2 A link type without a prefix inserts its emoji again and again
 *  - #11 Cover the suggester, the settings page and the alias replacement with tests
 *  - #28 Add file headers and doc comments to all source files
 *  - #37 Links in the same span element get the style of the last one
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
import type { MarkdownPostProcessorContext    } from "obsidian";
import      { InternalLinkPostProcessorPlugin } from "../../lib/dom/InternalLinkPostProcessorPlugin";
import      { MarkdownPostProcessorPlugin     } from "../../lib/dom/MarkdownPostProcessorPlugin";
import type { SmartLinkSettings               } from "../../lib/settings/SmartLinkSettings";
import      { createDocument,
              defined,
              invalid,
              mapping,
              resetWindows                    } from "../helpers";

// Settings with the link types "person" and "location".
const SETTINGS: SmartLinkSettings = { mappings: [mapping("@", "🧑", "person"), mapping(">", "📌", "location")], aliasMinLength: 2 };

/**
 *  Processes a rendered block.
 *
 *  @param block - The block; it is changed.
 *  @param settings - The settings of the plugin.
 *
 *  @returns The same block.
 *
 *  @issues #11
 */
function process(block: HTMLElement, settings = SETTINGS): HTMLElement {
  MarkdownPostProcessorPlugin.init(InternalLinkPostProcessorPlugin, settings)
    .postProcess(block, invalid<MarkdownPostProcessorContext>({}));
  return block;
}

/**
 *  Returns a rendered block.
 *
 *  @param html - The content of the block.
 *
 *  @returns The block.
 *
 *  @issues #11
 */
function createBlock(html: string): HTMLElement {
  const block = document.createElement("div");
  block.innerHTML = html;
  return block;
}

describe("Running 06.dom/01.00.InternalLinkPostProcessorPlugin.test.ts", () => {
  describe("Testing InternalLinkPostProcessorPlugin", () => {
    test("wraps every link that starts with an emoji of the settings", () => {
      const block = process(createBlock('<p>a <a class="internal-link">🧑Anna</a> b <a class="internal-link">📌 Berlin</a></p>'));

      expect(block.innerHTML).toBe(
        '<p>a <span data-sld-type="person"><a class="internal-link">🧑Anna</a></span> b ' +
        '<span data-sld-type="location"><a class="internal-link">📌 Berlin</a></span></p>'
      );
    });

    test("ignores spaces and zero-width characters in front of the emoji", () => {
      const block = process(createBlock('<a class="internal-link"> \u200B🧑Anna</a>'));

      expect(block.querySelector("span")?.getAttribute("data-sld-type")).toBe("person");
    });

    test("leaves a span of the note as it is", () => {
      const block = process(createBlock('<span class="note"><a class="internal-link">🧑Anna</a></span>'));

      expect(block.innerHTML).toBe('<span class="note"><span data-sld-type="person"><a class="internal-link">🧑Anna</a></span></span>');
    });

    test("gives every link in the same span its own link type, also if the block is processed again", () => {
      const block = process(createBlock(
        '<span><a class="internal-link">🧑Anna</a>, <a class="internal-link">📌Berlin</a>, <a class="internal-link">Carl</a></span>'
      ));
      const expected = '<span><span data-sld-type="person"><a class="internal-link">🧑Anna</a></span>, ' +
        '<span data-sld-type="location"><a class="internal-link">📌Berlin</a></span>, <a class="internal-link">Carl</a></span>';

      expect(block.innerHTML).toBe(expected);
      expect(process(block).innerHTML).toBe(expected);
    });

    test("moves the span into the document of the link", () => {
      const doc = createDocument();
      doc.body.innerHTML = '<a class="internal-link">🧑Anna</a>';
      process(doc.body);

      expect(doc.body.innerHTML).toBe('<span data-sld-type="person"><a class="internal-link">🧑Anna</a></span>');
      expect(defined(doc.querySelector("[data-sld-type]"), "the span").ownerDocument).toBe(doc);
      resetWindows();
    });

    test("changes nothing if a block is processed again", () => {
      const block = process(createBlock('<a class="internal-link">🧑Anna</a>'));
      const once  = block.innerHTML;

      expect(process(block).innerHTML).toBe(once);
    });

    test("updates the link type if the settings have changed", () => {
      const block = process(createBlock('<a class="internal-link">🧑Anna</a>'));
      process(block, { ...SETTINGS, mappings: [mapping("@", "🧑", "friend")] });

      expect(block.innerHTML).toBe('<span data-sld-type="friend"><a class="internal-link">🧑Anna</a></span>');
    });

    test.each([
      ["a link without an emoji", '<a class="internal-link">Anna</a>'],
      ["a link with the emoji at the end", '<a class="internal-link">Anna 🧑</a>'],
      ["a link without a text", '<a class="internal-link"></a>'],
      ["an external link", '<a class="external-link">🧑Anna</a>'],
      ["a block without links", "<p>🧑Anna</p>"]
    ])("changes nothing for %s", (_name, html) => {
      expect(process(createBlock(html)).innerHTML).toBe(html);
    });

    test("an empty emoji matches no link", () => {
      const incomplete = mapping(">", "", "location");
      const html       = '<a class="internal-link">🧑Anna</a>';

      expect(process(createBlock(html), { ...SETTINGS, mappings: [incomplete] }).innerHTML).toBe(html);
      expect(process(createBlock(html), { ...SETTINGS, mappings: [incomplete, mapping("@", "🧑", "person")] }).innerHTML)
        .toBe(`<span data-sld-type="person">${html}</span>`);
    });

    test.each([null, undefined])("changes nothing if the settings are %s", settings => {
      const html      = '<a class="internal-link">🧑Anna</a>';
      const block     = createBlock(html);
      const processor = MarkdownPostProcessorPlugin.init(InternalLinkPostProcessorPlugin, invalid<SmartLinkSettings>(settings));
      processor.postProcess(block, invalid<MarkdownPostProcessorContext>({}));

      expect(block.innerHTML).toBe(html);
    });
  });
});
