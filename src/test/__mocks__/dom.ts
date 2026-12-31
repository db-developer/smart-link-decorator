/**
 *  src/test/__mocks__/dom.ts: ts-notes-smart-link-decorator
 *
 *  The methods Obsidian adds to the elements of the DOM, as far as the tested
 *  parts of the plugin use them.
 *
 *//*
 *  Issues:
 *  - #7 Use the ts-obsidian packages for settings, translations and logging
 *  - #11 Cover the suggester, the settings page and the alias replacement with tests
 *  - #28 Add file headers and doc comments to all source files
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

// What an element can get when it is created.
interface ElementInfo { cls?: string; text?: string; attr?: Record<string, string> }

/**
 *  Adds an element as the last child.
 *
 *  @param this - The parent of the new element.
 *  @param tag - The name of the tag.
 *  @param info - Class, text and attributes of the element.
 *
 *  @returns The new element.
 *
 *  @issues #7
 */
function createEl(this: Node, tag: string, info: ElementInfo = {}): HTMLElement {
  const element = document.createElement(tag);

  if (info.cls)                element.className   = info.cls;
  if (info.text !== undefined) element.textContent = info.text;
  Object.entries(info.attr ?? {}).forEach(([name, value]) => element.setAttribute(name, value));

  this.appendChild(element);
  return element;
}

/**
 *  Installs the methods; called once by the replacement of the API.
 *
 *  @issues #11, #48
 */
export function installDomMethods(): void {
  Object.assign(Node.prototype, {
    createEl,

    /**
     *  Adds a `<div>` as the last child.
     *
     *  @param this - The parent of the new element.
     *  @param info - Class, text and attributes of the element.
     *
     *  @returns The new element.
     *
     *  @issues #7
     */
    createDiv(this: Node, info?: ElementInfo) { return createEl.call(this, "div", info); },

    /**
     *  Adds a `<span>` as the last child.
     *
     *  @param this - The parent of the new element.
     *  @param info - Class, text and attributes of the element.
     *
     *  @returns The new element.
     *
     *  @issues #7
     */
    createSpan(this: Node, info?: ElementInfo) { return createEl.call(this, "span", info); },

    /**
     *  Removes the content of the element.
     *
     *  @param this - The element.
     *
     *  @issues #7
     */
    empty(this: Element) { this.replaceChildren(); },

    /**
     *  Replaces the content of the element with a text.
     *
     *  @param this - The element.
     *  @param text - The text.
     *
     *  @issues #7
     */
    setText(this: Node, text: string) { this.textContent = text; }
  });

  Object.assign(globalThis, {
    /**
     *  Creates a `<span>` without a parent, in the document of the main window.
     *
     *  @returns The new element.
     *
     *  @issues #48
     */
    createSpan() { return document.createElement("span"); }
  });

  Object.defineProperty(Node.prototype, "win", { get: () => window });

  Object.assign(Element.prototype, {
    /**
     *  Adds classes to the element.
     *
     *  @param this - The element.
     *  @param names - The names of the classes.
     *
     *  @issues #7
     */
    addClass(this: Element, ...names: string[]) { this.classList.add(...names); },

    /**
     *  Removes classes from the element.
     *
     *  @param this - The element.
     *  @param names - The names of the classes.
     *
     *  @issues #7
     */
    removeClass(this: Element, ...names: string[]) { this.classList.remove(...names); }
  });

  // jsdom cannot draw; a test that needs a color replaces this
  Object.assign(HTMLCanvasElement.prototype, { getContext: () => null });
}
