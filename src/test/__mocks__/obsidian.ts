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
 *  - #28 Add file headers and doc comments to all source files
 *
 *  © 2025 - 2027, db-developer.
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

/**
 *  Returns the language of Obsidian.
 *
 *  @returns The code of the language.
 *
 *  @issues #7
 */
export function getLanguage(): string { return language; }

/**
 *  Sets the language that `getLanguage` returns.
 *
 *  @param value - The code of the language; without a value, English again.
 *
 *  @issues #7
 */
export function setLanguage(value = "en"): void { language = value; }

/**
 *  A message for the user.
 *
 *  @issues #7
 */
export class Notice {
  // The element of the message.
  messageEl = document.createElement("div");

  /**
   *  Shows the message; here, it is recorded.
   *
   *  @param message - The text.
   *
   *  @issues #7
   */
  constructor(message: string) { notices.push(message); }
}

// Called for every rendered block of a note.
type PostProcessor = (el: HTMLElement, ctx: unknown) => void;

/**
 *  The base class of a plugin. It records what the plugin registers.
 *
 *  @issues #11
 */
export class Plugin {
  // The registered settings pages.
  tabs: unknown[]                 = [];
  // The registered suggestion lists.
  suggesters: unknown[]           = [];
  // The registered processors for rendered notes.
  postProcessors: PostProcessor[] = [];
  // The registered extensions of the editor.
  extensions: unknown[]           = [];
  // The registered events.
  events: unknown[]               = [];
  // The saved settings; `null` if there are none.
  data: unknown                   = null;

  /**
   *  Creates the plugin.
   *
   *  @param app - The app of Obsidian.
   *  @param manifest - The manifest of the plugin.
   *
   *  @issues #11
   */
  constructor(public app: unknown, public manifest: unknown) {}

  /**
   *  Registers a settings page.
   *
   *  @param tab - The settings page.
   *
   *  @issues #11
   */
  addSettingTab(tab: unknown): void { this.tabs.push(tab); }

  /**
   *  Registers a suggestion list.
   *
   *  @param suggester - The suggestion list.
   *
   *  @issues #11
   */
  registerEditorSuggest(suggester: unknown): void { this.suggesters.push(suggester); }

  /**
   *  Registers a processor for rendered notes.
   *
   *  @param processor - The processor.
   *
   *  @issues #11
   */
  registerMarkdownPostProcessor(processor: PostProcessor): void { this.postProcessors.push(processor); }

  /**
   *  Registers an extension of the editor.
   *
   *  @param extension - The extension.
   *
   *  @issues #11
   */
  registerEditorExtension(extension: unknown): void { this.extensions.push(extension); }

  /**
   *  Registers an event.
   *
   *  @param ref - The event.
   *
   *  @issues #11
   */
  registerEvent(ref: unknown): void { this.events.push(ref); }

  /**
   *  Loads the saved settings.
   *
   *  @returns The settings, or `null` if there are none.
   *
   *  @issues #11
   */
  async loadData(): Promise<unknown> { return this.data; }

  /**
   *  Saves the settings as a copy, like a file.
   *
   *  @param data - The settings.
   *
   *  @returns A promise that is fulfilled when they are saved.
   *
   *  @issues #11
   */
  async saveData(data: unknown): Promise<void> { this.data = structuredClone(data); }
}

/**
 *  The base class of a settings page.
 *
 *  @issues #11
 */
export class PluginSettingTab {
  // The element of the page.
  containerEl = document.createElement("div");

  /**
   *  Creates the page.
   *
   *  @param app - The app of Obsidian.
   *  @param plugin - The plugin.
   *
   *  @issues #11
   */
  constructor(public app: unknown, public plugin: unknown) {}
}

/**
 *  The base class of a suggestion list.
 *
 *  @issues #11
 */
export class EditorSuggest {
  // What is suggested for at the moment; `null` while the list is closed.
  context: unknown = null;

  /**
   *  Creates the suggestion list.
   *
   *  @param app - The app of Obsidian.
   *
   *  @issues #11
   */
  constructor(public app: unknown) {}
}

/**
 *  The view of an open note.
 *
 *  @issues #11
 */
export class MarkdownView {
  // The element of the view.
  containerEl = document.createElement("div");
  // How often the reading view was rendered again.
  rerenders   = 0;
  // The reading view.
  previewMode = { rerender: (): void => { this.rerenders++; } };

  /**
   *  Creates the view.
   *
   *  @param editor - The editor of the note; a view can be without one.
   *
   *  @issues #11
   */
  constructor(public editor?: unknown) {}
}

/**
 *  A dialog. It closes like the dialog of Obsidian: with its button, a click next to
 *  it, and Escape.
 *
 *  @issues #7
 */
export class Modal {
  // The element around the whole dialog.
  containerEl = document.createElement("div");
  // The background; a click on it closes the dialog.
  bgEl        = this.containerEl.appendChild(document.createElement("div"));
  // The dialog itself.
  modalEl     = this.containerEl.appendChild(document.createElement("div"));
  // The button that closes the dialog.
  closeEl     = this.modalEl.appendChild(document.createElement("div"));
  // The title.
  titleEl     = this.modalEl.appendChild(document.createElement("div"));
  // The content; the plugin fills it.
  contentEl   = this.modalEl.appendChild(document.createElement("div"));
  // Whether the dialog is open.
  isOpen      = false;
  // The dialog that was opened last.
  static last: Modal | null = null;

  /**
   *  Creates the dialog without showing it.
   *
   *  @param app - The app of Obsidian.
   *
   *  @issues #7
   */
  constructor(public app: unknown) {
    this.closeEl.addEventListener("click", () => this.close());
    this.bgEl.addEventListener("click", () => this.close());
    this.containerEl.addEventListener("keydown", event => { if (event.key === "Escape") this.onEscapeKey(event); });
  }

  /**
   *  Shows the dialog.
   *
   *  @issues #7
   */
  open(): void {
    this.isOpen = true;
    Modal.last = this;
    document.body.appendChild(this.containerEl);
    this.onOpen();
  }

  /**
   *  Closes the dialog.
   *
   *  @issues #7
   */
  close(): void {
    this.isOpen = false;
    this.containerEl.remove();
    this.onClose();
  }

  /**
   *  Closes the dialog, unless the key was handled already.
   *
   *  @param event - The pressed key.
   *
   *  @issues #7
   */
  onEscapeKey(event: KeyboardEvent): void { if (!event.defaultPrevented) this.close(); }

  /**
   *  Called when the dialog opens; the plugin overrides it.
   *
   *  @issues #7
   */
  onOpen(): void {}

  /**
   *  Called when the dialog closes; the plugin overrides it.
   *
   *  @issues #7
   */
  onClose(): void {}

  /**
   *  Sets the title.
   *
   *  @param title - The title.
   *
   *  @returns The dialog itself.
   *
   *  @issues #7
   */
  setTitle(title: string): this {
    this.titleEl.textContent = title;
    return this;
  }
}

/**
 *  What all components with an `<input>` have in common.
 *
 *  @issues #7
 */
class InputComponent {
  // The element of the component.
  inputEl: HTMLInputElement;

  /**
   *  Adds the element.
   *
   *  @param container - The element that gets the component.
   *  @param type - The type of the `<input>`.
   *
   *  @issues #7
   */
  constructor(container: HTMLElement, type: string) {
    this.inputEl = container.appendChild(document.createElement("input"));
    this.inputEl.type = type;
  }

  /**
   *  Sets the text that is shown while the field is empty.
   *
   *  @param text - The text.
   *
   *  @returns The component itself.
   *
   *  @issues #7
   */
  setPlaceholder(text: string): this {
    this.inputEl.placeholder = text;
    return this;
  }
}

/**
 *  A field for a text.
 *
 *  @issues #7
 */
export class TextComponent extends InputComponent {
  /**
   *  Adds the field.
   *
   *  @param container - The element that gets the component.
   *
   *  @issues #7
   */
  constructor(container: HTMLElement) { super(container, "text"); }

  /**
   *  Returns the text.
   *
   *  @returns The text of the field.
   *
   *  @issues #7
   */
  getValue(): string { return this.inputEl.value; }

  /**
   *  Sets the text.
   *
   *  @param value - The text.
   *
   *  @returns The component itself.
   *
   *  @issues #7
   */
  setValue(value: string): this {
    this.inputEl.value = value;
    return this;
  }

  /**
   *  Calls the callback whenever the user changes the text.
   *
   *  @param callback - Gets the new value.
   *
   *  @returns The component itself.
   *
   *  @issues #7
   */
  onChange(callback: (value: string) => void): this {
    this.inputEl.addEventListener("input", () => callback(this.inputEl.value));
    return this;
  }
}

/**
 *  A color picker. Like in Obsidian, `setValue` calls the callback of `onChange`, too.
 *
 *  @issues #7
 */
export class ColorComponent extends InputComponent {
  /**
   *  Adds the color picker.
   *
   *  @param container - The element that gets the component.
   *
   *  @issues #7
   */
  constructor(container: HTMLElement) { super(container, "color"); }

  /**
   *  Sets the color.
   *
   *  @param value - The color, as `#rrggbb`.
   *
   *  @returns The component itself.
   *
   *  @issues #7
   */
  setValue(value: string): this {
    this.inputEl.value = value;
    this.inputEl.dispatchEvent(new Event("input"));
    return this;
  }

  /**
   *  Calls the callback whenever the color changes.
   *
   *  @param callback - Gets the new value.
   *
   *  @returns The component itself.
   *
   *  @issues #7
   */
  onChange(callback: (value: string) => void): this {
    this.inputEl.addEventListener("input", () => callback(this.inputEl.value));
    return this;
  }
}

/**
 *  A select box.
 *
 *  @issues #7
 */
export class DropdownComponent {
  // The element of the component.
  selectEl: HTMLSelectElement;

  /**
   *  Adds the select box.
   *
   *  @param container - The element that gets the component.
   *
   *  @issues #7
   */
  constructor(container: HTMLElement) { this.selectEl = container.appendChild(document.createElement("select")); }

  /**
   *  Adds an option.
   *
   *  @param value - The value of the option.
   *  @param display - The text of the option.
   *
   *  @returns The component itself.
   *
   *  @issues #7
   */
  addOption(value: string, display: string): this {
    this.selectEl.add(new Option(display, value));
    return this;
  }

  /**
   *  Returns the selected option.
   *
   *  @returns The value of the option.
   *
   *  @issues #7
   */
  getValue(): string { return this.selectEl.value; }

  /**
   *  Selects an option.
   *
   *  @param value - The value of the option.
   *
   *  @returns The component itself.
   *
   *  @issues #7
   */
  setValue(value: string): this {
    this.selectEl.value = value;
    return this;
  }

  /**
   *  Calls the callback whenever the user selects an option.
   *
   *  @param callback - Gets the new value.
   *
   *  @returns The component itself.
   *
   *  @issues #7
   */
  onChange(callback: (value: string) => void): this {
    this.selectEl.addEventListener("change", () => callback(this.selectEl.value));
    return this;
  }
}

/**
 *  A slider. It shows its value next to the slider; here it is the attribute
 *  `data-display`.
 *
 *  @issues #7
 */
export class SliderComponent {
  // The element of the component.
  sliderEl: HTMLInputElement;
  // Turns the value into the text that is shown.
  private format: (value: number) => string = String;

  /**
   *  Adds the slider.
   *
   *  @param container - The element that gets the component.
   *
   *  @issues #7
   */
  constructor(container: HTMLElement) {
    this.sliderEl = container.appendChild(document.createElement("input"));
    this.sliderEl.type = "range";
    this.sliderEl.addEventListener("input", () => { this.show(); });
  }

  /**
   *  Shows the current value.
   *
   *  @issues #7
   */
  private show(): void { this.sliderEl.dataset["display"] = this.format(Number(this.sliderEl.value)); }

  /**
   *  Sets the range of the values.
   *
   *  @param min - The lowest value.
   *  @param max - The highest value.
   *  @param step - The distance between two values.
   *
   *  @returns The component itself.
   *
   *  @issues #7
   */
  setLimits(min: number, max: number, step: number): this {
    Object.assign(this.sliderEl, { min: String(min), max: String(max), step: String(step) });
    return this;
  }

  /**
   *  Sets how the value is shown.
   *
   *  @param format - Turns the value into a text.
   *
   *  @returns The component itself.
   *
   *  @issues #7
   */
  setDisplayFormat(format: (value: number) => string): this {
    this.format = format;
    this.show();
    return this;
  }

  /**
   *  Locks or unlocks the slider.
   *
   *  @param disabled - Whether the slider is locked.
   *
   *  @returns The component itself.
   *
   *  @issues #7
   */
  setDisabled(disabled: boolean): this {
    this.sliderEl.disabled = disabled;
    return this;
  }

  /**
   *  In Obsidian, reports every value while the slider moves; here, nothing has to be
   *  done for it.
   *
   *  @returns The component itself.
   *
   *  @issues #7
   */
  setInstant(): this { return this; }

  /**
   *  Sets the value.
   *
   *  @param value - The value.
   *
   *  @returns The component itself.
   *
   *  @issues #7
   */
  setValue(value: number): this {
    this.sliderEl.value = String(value);
    this.show();
    return this;
  }

  /**
   *  Calls the callback whenever the user moves the slider.
   *
   *  @param callback - Gets the new value.
   *
   *  @returns The component itself.
   *
   *  @issues #7
   */
  onChange(callback: (value: number) => void): this {
    this.sliderEl.addEventListener("input", () => callback(Number(this.sliderEl.value)));
    return this;
  }
}

/**
 *  A switch.
 *
 *  @issues #7
 */
export class ToggleComponent extends InputComponent {
  /**
   *  Adds the switch.
   *
   *  @param container - The element that gets the component.
   *
   *  @issues #7
   */
  constructor(container: HTMLElement) { super(container, "checkbox"); }

  /**
   *  Turns the switch on or off.
   *
   *  @param value - Whether the switch is on.
   *
   *  @returns The component itself.
   *
   *  @issues #7
   */
  setValue(value: boolean): this {
    this.inputEl.checked = value;
    return this;
  }

  /**
   *  Calls the callback whenever the user turns the switch on or off.
   *
   *  @param callback - Gets the new value.
   *
   *  @returns The component itself.
   *
   *  @issues #7
   */
  onChange(callback: (value: boolean) => void): this {
    // jsdom fires "change" only for elements that are part of the page
    this.inputEl.addEventListener("click", () => callback(this.inputEl.checked));
    return this;
  }
}

/**
 *  A button with a text.
 *
 *  @issues #7
 */
export class ButtonComponent {
  // The element of the component.
  buttonEl: HTMLButtonElement;

  /**
   *  Adds the button.
   *
   *  @param container - The element that gets the component.
   *
   *  @issues #7
   */
  constructor(container: HTMLElement) { this.buttonEl = container.appendChild(document.createElement("button")); }

  /**
   *  Sets the text of the button.
   *
   *  @param text - The text.
   *
   *  @returns The component itself.
   *
   *  @issues #7
   */
  setButtonText(text: string): this {
    this.buttonEl.textContent = text;
    return this;
  }

  /**
   *  In Obsidian, highlights the button; here, nothing has to be done for it.
   *
   *  @returns The component itself.
   *
   *  @issues #7
   */
  setCta(): this { return this; }

  /**
   *  Calls the callback for every click.
   *
   *  @param callback - What the button does.
   *
   *  @returns The component itself.
   *
   *  @issues #7
   */
  onClick(callback: () => void): this {
    this.buttonEl.addEventListener("click", callback);
    return this;
  }
}

/**
 *  A button with an icon.
 *
 *  @issues #7
 */
export class ExtraButtonComponent {
  // The element of the component.
  extraSettingsEl: HTMLElement;

  /**
   *  Adds the button.
   *
   *  @param container - The element that gets the component.
   *
   *  @issues #7
   */
  constructor(container: HTMLElement) { this.extraSettingsEl = container.appendChild(document.createElement("a")); }

  /**
   *  Sets the icon; here, it is the attribute `data-icon`.
   *
   *  @param icon - The name of the icon.
   *
   *  @returns The component itself.
   *
   *  @issues #7
   */
  setIcon(icon: string): this {
    this.extraSettingsEl.dataset["icon"] = icon;
    return this;
  }

  /**
   *  Sets the text that is shown at the mouse pointer.
   *
   *  @param text - The text.
   *
   *  @returns The component itself.
   *
   *  @issues #7
   */
  setTooltip(text: string): this {
    this.extraSettingsEl.title = text;
    return this;
  }

  /**
   *  Calls the callback for every click.
   *
   *  @param callback - What the button does.
   *
   *  @returns The component itself.
   *
   *  @issues #7
   */
  onClick(callback: () => void): this {
    this.extraSettingsEl.addEventListener("click", callback);
    return this;
  }
}

/**
 *  A row of a settings page.
 *
 *  @issues #7
 */
export class Setting {
  // The element of the row.
  settingEl: HTMLElement;
  // The element for the controls.
  controlEl: HTMLElement;

  /**
   *  Adds the row.
   *
   *  @param container - The element that gets the row.
   *
   *  @issues #7
   */
  constructor(container: HTMLElement) {
    this.settingEl = container.appendChild(document.createElement("div"));
    this.settingEl.className = "setting-item";
    this.controlEl = this.settingEl.appendChild(document.createElement("div"));
  }

  /**
   *  Sets the name; here, it is the attribute `data-name`.
   *
   *  @param name - The name of the setting.
   *
   *  @returns The row itself.
   *
   *  @issues #7
   */
  setName(name: string): this {
    this.settingEl.dataset["name"] = name;
    return this;
  }

  /**
   *  Sets the description; here, it is the attribute `data-desc`.
   *
   *  @param text - The description of the setting.
   *
   *  @returns The row itself.
   *
   *  @issues #7
   */
  setDesc(text: string): this {
    this.settingEl.dataset["desc"] = text;
    return this;
  }

  /**
   *  Adds a field for a text to the row.
   *
   *  @param callback - Gets a field for a text.
   *
   *  @returns The row itself.
   *
   *  @issues #7
   */
  addText(callback: (component: TextComponent) => void): this {
    callback(new TextComponent(this.settingEl));
    return this;
  }

  /**
   *  Adds a switch to the row.
   *
   *  @param callback - Gets a switch.
   *
   *  @returns The row itself.
   *
   *  @issues #7
   */
  addToggle(callback: (component: ToggleComponent) => void): this {
    callback(new ToggleComponent(this.settingEl));
    return this;
  }

  /**
   *  Adds a select box to the row.
   *
   *  @param callback - Gets a select box.
   *
   *  @returns The row itself.
   *
   *  @issues #20
   */
  addDropdown(callback: (component: DropdownComponent) => void): this {
    callback(new DropdownComponent(this.settingEl));
    return this;
  }

  /**
   *  Adds a color picker to the row.
   *
   *  @param callback - Gets a color picker.
   *
   *  @returns The row itself.
   *
   *  @issues #7
   */
  addColorPicker(callback: (component: ColorComponent) => void): this {
    callback(new ColorComponent(this.settingEl));
    return this;
  }

  /**
   *  Adds a button to the row.
   *
   *  @param callback - Gets a button.
   *
   *  @returns The row itself.
   *
   *  @issues #7
   */
  addButton(callback: (component: ButtonComponent) => void): this {
    callback(new ButtonComponent(this.settingEl));
    return this;
  }
}

/**
 *  What `openPage` needs of a settings page.
 *
 *  @issues #7
 */
interface Page {
  // The element of the page.
  containerEl: HTMLElement;

  /**
   *  Returns the definitions of the rows.
   *
   *  @returns The definitions in their order.
   *
   *  @issues #7
   */
  getSettingDefinitions(): object[];
}

/**
 *  Opens a settings page like Obsidian: a group with a row for every definition, which
 *  renders its own content.
 *
 *  @param page - The settings page.
 *
 *  @issues #7
 */
export function openPage(page: Page): void {
  const group = document.createElement("div");
  const definitions = invalid<{ render(setting: Setting, group: HTMLElement): void }[]>(page.getSettingDefinitions());

  page.containerEl.replaceChildren(group);
  definitions.forEach(definition => { definition.render(new Setting(group), group); });
}
