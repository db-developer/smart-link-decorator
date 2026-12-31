/**
 *  src/test/__mocks__/dom.ts: ts-notes-smart-link-decorator
 *
 *  The methods Obsidian adds to the elements of the DOM, as far as the tested
 *  parts of the plugin use them.
 *
 *//*
 *  Issues:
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
interface ElementInfo { cls?: string; text?: string }

/**
 *  Installs the methods; called once by the replacement of the API.
 */
export function installDomMethods(): void {
  Object.assign(Node.prototype, {
    createEl(this: Node, tag: string, info: ElementInfo = {}): HTMLElement {
      const element = document.createElement(tag);

      if (info.cls)                element.className   = info.cls;
      if (info.text !== undefined) element.textContent = info.text;

      this.appendChild(element);
      return element;
    }
  });

  Object.assign(Element.prototype, {
    addClass(this: Element, ...names: string[]) { this.classList.add(...names); }
  });
}
