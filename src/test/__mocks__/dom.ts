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
 *
 *  © 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
interface ElementInfo { cls?: string; text?: string; attr?: Record<string, string> }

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
 */
export function installDomMethods(): void {
  Object.assign(Node.prototype, {
    createEl,
    createDiv(this: Node, info?: ElementInfo) { return createEl.call(this, "div", info); },
    createSpan(this: Node, info?: ElementInfo) { return createEl.call(this, "span", info); },
    empty(this: Element) { this.replaceChildren(); },
    setText(this: Node, text: string) { this.textContent = text; }
  });

  Object.defineProperty(Node.prototype, "win", { get: () => window });

  Object.assign(Element.prototype, {
    addClass(this: Element, ...names: string[]) { this.classList.add(...names); },
    removeClass(this: Element, ...names: string[]) { this.classList.remove(...names); }
  });

  // jsdom cannot draw; a test that needs a color replaces this
  Object.assign(HTMLCanvasElement.prototype, { getContext: () => null });
}
