/**
 *  src/test/__mocks__/obsidian.ts: ts-notes-smart-link-decorator
 *
 *  Hand-written replacement for the Obsidian API, which exists only in the app.
 *  It records what the plugin registers. The components create real elements, so
 *  that tests can use the settings page like a user.
 *
 *//*
 *  Issues:
 *  - #7 Use the ts-obsidian packages for settings, translations and logging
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
import { invalid           } from "../helpers";

installDomMethods();

// Every notice shown since the last reset.
export const notices: string[] = [];

// Where Obsidian runs; a test can replace the value.
export const Platform = { get isMobile(): boolean { return false; } };

// The language of Obsidian; a test can replace the value.
let language = "en";

export function getLanguage(): string { return language; }

/**
 *  Sets the language `getLanguage` returns; without a value, English again.
 */
export function setLanguage(value = "en"): void { language = value; }

export class Notice {
  messageEl = document.createElement("div");

  constructor(message: string) { notices.push(message); }
}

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
  containerEl = document.createElement("div");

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

/**
 *  Closes like the dialog of Obsidian: with its button, a click next to it, and Escape.
 */
export class Modal {
  containerEl = document.createElement("div");
  bgEl        = this.containerEl.appendChild(document.createElement("div"));
  modalEl     = this.containerEl.appendChild(document.createElement("div"));
  closeEl     = this.modalEl.appendChild(document.createElement("div"));
  titleEl     = this.modalEl.appendChild(document.createElement("div"));
  contentEl   = this.modalEl.appendChild(document.createElement("div"));
  isOpen      = false;
  static last: Modal | null = null;

  constructor(public app: unknown) {
    this.closeEl.addEventListener("click", () => this.close());
    this.bgEl.addEventListener("click", () => this.close());
    this.containerEl.addEventListener("keydown", event => { if (event.key === "Escape") this.onEscapeKey(event); });
  }

  open(): void {
    this.isOpen = true;
    Modal.last = this;
    document.body.appendChild(this.containerEl);
    this.onOpen();
  }

  close(): void {
    this.isOpen = false;
    this.containerEl.remove();
    this.onClose();
  }

  onEscapeKey(event: KeyboardEvent): void { if (!event.defaultPrevented) this.close(); }
  onOpen(): void { /* overridden */ }
  onClose(): void { /* overridden */ }

  setTitle(title: string): this {
    this.titleEl.textContent = title;
    return this;
  }
}

class InputComponent {
  inputEl: HTMLInputElement;

  constructor(container: HTMLElement, type: string) {
    this.inputEl = container.appendChild(document.createElement("input"));
    this.inputEl.type = type;
  }

  setPlaceholder(text: string): this {
    this.inputEl.placeholder = text;
    return this;
  }
}

export class TextComponent extends InputComponent {
  constructor(container: HTMLElement) { super(container, "text"); }

  getValue(): string { return this.inputEl.value; }

  setValue(value: string): this {
    this.inputEl.value = value;
    return this;
  }

  onChange(callback: (value: string) => void): this {
    this.inputEl.addEventListener("input", () => callback(this.inputEl.value));
    return this;
  }
}

/**
 *  Like in Obsidian, `setValue` calls the callback of `onChange`, too.
 */
export class ColorComponent extends InputComponent {
  constructor(container: HTMLElement) { super(container, "color"); }

  setValue(value: string): this {
    this.inputEl.value = value;
    this.inputEl.dispatchEvent(new Event("input"));
    return this;
  }

  onChange(callback: (value: string) => void): this {
    this.inputEl.addEventListener("input", () => callback(this.inputEl.value));
    return this;
  }
}

export class DropdownComponent {
  selectEl: HTMLSelectElement;

  constructor(container: HTMLElement) { this.selectEl = container.appendChild(document.createElement("select")); }

  addOption(value: string, display: string): this {
    this.selectEl.add(new Option(display, value));
    return this;
  }

  getValue(): string { return this.selectEl.value; }

  setValue(value: string): this {
    this.selectEl.value = value;
    return this;
  }

  onChange(callback: (value: string) => void): this {
    this.selectEl.addEventListener("change", () => callback(this.selectEl.value));
    return this;
  }
}

/**
 *  Shows its value next to the slider; here it is the attribute `data-display`.
 */
export class SliderComponent {
  sliderEl: HTMLInputElement;
  private format: (value: number) => string = String;

  constructor(container: HTMLElement) {
    this.sliderEl = container.appendChild(document.createElement("input"));
    this.sliderEl.type = "range";
    this.sliderEl.addEventListener("input", () => { this.show(); });
  }

  private show(): void { this.sliderEl.dataset["display"] = this.format(Number(this.sliderEl.value)); }

  setLimits(min: number, max: number, step: number): this {
    Object.assign(this.sliderEl, { min: String(min), max: String(max), step: String(step) });
    return this;
  }

  setDisplayFormat(format: (value: number) => string): this {
    this.format = format;
    this.show();
    return this;
  }

  setDisabled(disabled: boolean): this {
    this.sliderEl.disabled = disabled;
    return this;
  }

  setInstant(): this { return this; }

  setValue(value: number): this {
    this.sliderEl.value = String(value);
    this.show();
    return this;
  }

  onChange(callback: (value: number) => void): this {
    this.sliderEl.addEventListener("input", () => callback(Number(this.sliderEl.value)));
    return this;
  }
}

export class ToggleComponent extends InputComponent {
  constructor(container: HTMLElement) { super(container, "checkbox"); }

  setValue(value: boolean): this {
    this.inputEl.checked = value;
    return this;
  }

  onChange(callback: (value: boolean) => void): this {
    // jsdom fires "change" only for elements that are part of the page
    this.inputEl.addEventListener("click", () => callback(this.inputEl.checked));
    return this;
  }
}

export class ButtonComponent {
  buttonEl: HTMLButtonElement;

  constructor(container: HTMLElement) { this.buttonEl = container.appendChild(document.createElement("button")); }

  setButtonText(text: string): this {
    this.buttonEl.textContent = text;
    return this;
  }

  setCta(): this { return this; }

  onClick(callback: () => void): this {
    this.buttonEl.addEventListener("click", callback);
    return this;
  }
}

export class ExtraButtonComponent {
  extraSettingsEl: HTMLElement;

  constructor(container: HTMLElement) { this.extraSettingsEl = container.appendChild(document.createElement("a")); }

  setIcon(icon: string): this {
    this.extraSettingsEl.dataset["icon"] = icon;
    return this;
  }

  setTooltip(text: string): this {
    this.extraSettingsEl.title = text;
    return this;
  }

  onClick(callback: () => void): this {
    this.extraSettingsEl.addEventListener("click", callback);
    return this;
  }
}

export class Setting {
  settingEl: HTMLElement;
  controlEl: HTMLElement;

  constructor(container: HTMLElement) {
    this.settingEl = container.appendChild(document.createElement("div"));
    this.settingEl.className = "setting-item";
    this.controlEl = this.settingEl.appendChild(document.createElement("div"));
  }

  setName(name: string): this {
    this.settingEl.dataset["name"] = name;
    return this;
  }

  setDesc(text: string): this {
    this.settingEl.dataset["desc"] = text;
    return this;
  }

  addText(callback: (component: TextComponent) => void): this {
    callback(new TextComponent(this.settingEl));
    return this;
  }

  addToggle(callback: (component: ToggleComponent) => void): this {
    callback(new ToggleComponent(this.settingEl));
    return this;
  }

  addDropdown(callback: (component: DropdownComponent) => void): this {
    callback(new DropdownComponent(this.settingEl));
    return this;
  }

  addColorPicker(callback: (component: ColorComponent) => void): this {
    callback(new ColorComponent(this.settingEl));
    return this;
  }

  addButton(callback: (component: ButtonComponent) => void): this {
    callback(new ButtonComponent(this.settingEl));
    return this;
  }
}

// What `openPage` needs of a settings page.
interface Page {
  containerEl: HTMLElement;
  getSettingDefinitions(): object[];
}

/**
 *  Opens a settings page like Obsidian: a group with a row for every definition,
 *  which renders its own content.
 */
export function openPage(page: Page): void {
  const group = document.createElement("div");
  const definitions = invalid<{ render(setting: Setting, group: HTMLElement): void }[]>(page.getSettingDefinitions());

  page.containerEl.replaceChildren(group);
  definitions.forEach(definition => { definition.render(new Setting(group), group); });
}
