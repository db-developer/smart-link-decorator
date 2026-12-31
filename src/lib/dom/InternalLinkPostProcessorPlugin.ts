/**
 *  src/lib/dom/InternalLinkPostProcessorPlugin.ts: ts-notes-smart-link-decorator
 *
 *  Marks the links in rendered notes with their link type.
 *
 *  @module ts-notes-smart-link-decorator/dom/InternalLinkPostProcessorPlugin
 *
 *//*
 *  Issues:
 *  - initial implementation (before issues were tracked)
 *  - #1 Enforce 100 % coverage thresholds in the Vitest configuration
 *  - #2 A link type without a prefix inserts its emoji again and again
 *  - #10 Add ESLint and a type check
 *  - #28 Add file headers and doc comments to all source files
 *  - #37 Links in the same span element get the style of the last one
 *  - #41 Links with brackets or a second "|" in the alias are not styled in Live Preview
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
import { MarkdownPostProcessorPlugin } from "./MarkdownPostProcessorPlugin";
import { SmartLinkSettings           } from "../settings/SmartLinkSettings";
import { startsWithMark,
         toVisibleText               } from "../utils/match";

// The attribute with the link type. Only elements of the plugin have it.
const TYPE = "data-sld-type";

/**
 *  Marks every link whose text starts with the emoji of a link type: the link gets a
 *  `<span>` around it with the link type in the attribute `data-sld-type`. The style
 *  sheet of the plugin gives the marked links their look.
 *
 *  Obsidian uses it for the reading view, and for the tables and callouts in Live
 *  Preview.
 *
 *  @issues initial implementation, #2
 */
export const InternalLinkPostProcessorPlugin = MarkdownPostProcessorPlugin.fromClass(
  class {
    // The settings of the plugin, as set before every run.
    private _settings!: SmartLinkSettings;

    /**
     *  Sets the settings for the next run.
     *
     *  @param settings - The settings of the plugin.
     *
     *  @issues none (initial implementation)
     */
    public set settings(settings: SmartLinkSettings) {
      this._settings = settings;
    }

    /**
     *  Returns the settings of the plugin.
     *
     *  @returns The settings that were set last.
     *
     *  @issues none (initial implementation)
     */
    public get settings(): SmartLinkSettings {
      return this._settings;
    }

    /**
     *  Returns the emojis of all link types. In a rendered note, they stand where the
     *  prefix was typed.
     *
     *  @returns The emojis in the order of the link types; empty without settings.
     *
     *  @issues none (initial implementation)
     */
    public getKnownPrefixes(): string[] {
      // There are no settings before the first call of `postProcess`.
      return this.settings?.mappings.map(m => m.emoji) || [];
    }

    /**
     *  Returns all links to other notes in a rendered block.
     *
     *  @param el - The rendered block.
     *
     *  @returns The links, whether they belong to a link type or not.
     *
     *  @issues none (initial implementation)
     */
    public getAllInternalLinks(el: HTMLElement): NodeListOf<HTMLAnchorElement> {
      return el.querySelectorAll<HTMLAnchorElement>("a.internal-link");
    }

    /**
     *  Returns the links whose text starts with one of the given emojis. An empty emoji
     *  matches nothing.
     *
     *  @param links - The links to check.
     *  @param prefixes - The emojis of the link types.
     *
     *  @returns The links that belong to a link type, each with the index of its emoji.
     *
     *  @issues initial implementation, #1, #2, #41
     */
    public filterLinks(
      links: readonly HTMLAnchorElement[],
      prefixes: readonly string[]
    ): { el: HTMLAnchorElement; index: number }[] {
      const result: { el: HTMLAnchorElement; index: number }[] = [];

      for (const link of links) {
        const text = toVisibleText(link.textContent);
        if (!text) continue;

        const idx = prefixes.findIndex(prefix => startsWithMark(text, prefix));
        if (idx === -1) continue;

        result.push({ el: link, index: idx });
      }

      return result;
    }

    /**
     *  Writes the current link type of a link into the attribute `data-sld-type`.
     *
     *  @param node - The link, the element around it and the index of its link type.
     *
     *  @returns The same object.
     *
     *  @issues initial implementation, #1
     */
    public setDataSldType(
      node: { el: HTMLAnchorElement; span: HTMLSpanElement; index: number }
    ): { el: HTMLAnchorElement; span: HTMLSpanElement; index: number } {
      const span = node.span;
      // The index was found in the same settings, see filterLinks.
      const mapping = this.settings.mappings[node.index]!;

      const value = span.getAttribute(TYPE);
      // An attribute that is right already is not touched.
      if (value !== mapping.linkType) {
        span.setAttribute(TYPE, mapping.linkType);
      }
      return node;
    }

    /**
     *  Marks a link with its link type. The mark is a `<span>` around the link, which is
     *  added if it is missing.
     *
     *  A `<span>` of the note or of another plugin is left alone: it can contain several
     *  links and other text.
     *
     *  @param node - The link and the index of its link type.
     *
     *  @returns The link, the element around it and the index of its link type.
     *
     *  @issues initial implementation, #1, #37, #48
     */
    public ensureSpanWrapper(
      node: { el: HTMLAnchorElement; index: number }
    ): { el: HTMLAnchorElement; span: HTMLSpanElement; index: number } {
      let parentSpan = node.el.parentElement;
      if (!parentSpan?.hasAttribute(TYPE)) {
        const span = createSpan();

        /*
         *  The new element takes the place of the link and gets the link as its content.
         *  In a pop-out window, it moves into the document of the link.
         */
        node.el.replaceWith(span);
        span.appendChild(node.el);

        parentSpan = span;
      }
      const item = { el: node.el, span: parentSpan, index: node.index };
      return this.setDataSldType(item);
    }

    /**
     *  Marks all links of a rendered block that belong to a link type.
     *
     *  @param el - The rendered block.
     *
     *  @issues none (initial implementation)
     */
    public onPostProcess(el: HTMLElement): void {
      const emojis: string[] = this.getKnownPrefixes();
      const links: { el: HTMLAnchorElement; index: number }[] = this.filterLinks(
        Array.from(this.getAllInternalLinks(el)),
        emojis
      );

      links.forEach(node => this.ensureSpanWrapper(node));
    }
  }
);
