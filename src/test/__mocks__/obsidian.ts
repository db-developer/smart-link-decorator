/**
 *  src/test/__mocks__/obsidian.ts: ts-notes-smart-link-decorator
 *
 *  Hand-written replacement for the Obsidian API, which exists only in the app.
 *  It records what the plugin registers.
 *
 *//*
 *  Issues:
 *  - #8 Attach the styles without style elements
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
import { installDomMethods } from "./dom";

installDomMethods();

// Called for every rendered block of a note.
type PostProcessor = (el: HTMLElement, ctx: unknown) => void;

export class Plugin {
  tabs: unknown[]                 = [];
  suggesters: unknown[]           = [];
  postProcessors: PostProcessor[] = [];
  extensions: unknown[]           = [];
  events: unknown[]               = [];
  data: unknown                   = null;

  constructor(public app: unknown, public manifest: unknown) {}

  addSettingTab(tab: unknown): void { this.tabs.push(tab); }
  registerEditorSuggest(suggester: unknown): void { this.suggesters.push(suggester); }
  registerMarkdownPostProcessor(processor: PostProcessor): void { this.postProcessors.push(processor); }
  registerEditorExtension(extension: unknown): void { this.extensions.push(extension); }
  registerEvent(ref: unknown): void { this.events.push(ref); }
  async loadData(): Promise<unknown> { return this.data; }
  async saveData(data: unknown): Promise<void> { this.data = structuredClone(data); }
}

export class PluginSettingTab {
  constructor(public app: unknown, public plugin: unknown) {}
}

export class EditorSuggest {
  context: unknown = null;

  constructor(public app: unknown) {}
}

export class MarkdownView {
  containerEl = document.createElement("div");
  // How often the reading view was rendered again.
  rerenders   = 0;
  previewMode = { rerender: (): void => { this.rerenders++; } };

  constructor(public editor?: unknown) {}
}
