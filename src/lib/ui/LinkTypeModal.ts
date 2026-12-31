/**
 *  src/lib/ui/LinkTypeModal.ts: ts-notes-smart-link-decorator
 *
 *  Dialog for one link type.
 *
 *  The dialog shows and changes only a copy of the link type. Closing it checks the
 *  copy (`checkMapping`) and hands it over if it is valid. Escape discards it, and on
 *  mobile devices, which have no such key, a button.
 *
 *  @module ts-notes-smart-link-decorator/ui/LinkTypeModal
 *
 *//*
 *  Issues:
 *  - #7 Use the ts-obsidian packages for settings, translations and logging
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
import      { App,
              Modal,
              Platform,
              Setting        } from "obsidian";
import      { I18N           } from "../i18n";
import      { typedCharacter } from "../settings/character";
import      { checkMapping   } from "../settings/check";
import type { PrefixMapping  } from "../types/PrefixMapping";
import      { ColorField     } from "./ColorField";

// The fields of a link type with a text the user types.
type TextField = "prefix" | "emoji" | "linkType";

// The elements of a field that show a problem.
interface FieldElements { inputEl: HTMLInputElement; problemEl: HTMLElement }

/**
 *  Edits a copy of the link type; the link type itself changes only when it is saved.
 */
export class LinkTypeModal extends Modal {
  // The copy of the link type that the dialog changes.
  private readonly draft: PrefixMapping;
  // The fields with a text, to show their problems.
  private readonly fields = new Map<TextField, FieldElements>();
  // Removes the listener at the window, which outlives the dialog.
  private readonly listeners = new AbortController();

  // Whether the link type was saved or the changes were discarded already.
  private isDone          = false;
  // Whether the dialog closes because its window does.
  private isWindowClosing = false;

  /**
   *  Creates the dialog with a copy of the link type.
   *
   *  @param app - The app of Obsidian.
   *  @param mapping - The link type to edit; it is not changed.
   *  @param others - The prefixes of all other link types.
   *  @param onSave - Gets the changed copy of the link type.
   *
   *  @issues #7
   */
  constructor(app: App, mapping: PrefixMapping, private readonly others: string[], private readonly onSave: (result: PrefixMapping) => void) {
    super(app);
    this.draft = { ...mapping };

    // the second click of a double click on "Edit" would land next to the new dialog and close it
    this.containerEl.addEventListener("click", event => {
      if ((event.detail > 1) && (!event.composedPath().includes(this.modalEl))) event.stopPropagation();
    }, { capture: true });
  }

  /**
   *  Builds the fields of the dialog. Obsidian calls this when the dialog opens.
   *
   *  @issues #7
   */
  override onOpen(): void {
    this.setTitle(I18N("modal.title"));
    this.contentEl.createEl("p", { cls: "setting-item-description", text: I18N(Platform.isMobile ? "modal.hint.mobile" : "modal.hint") });

    this.addCharacterField("prefix", I18N("field.prefix.name"), I18N("field.prefix.desc"));
    this.addCharacterField("emoji",  I18N("field.emoji.name"),  I18N("field.emoji.desc"));
    this.addTextField("linkType",    I18N("field.name.name"),   I18N("field.name.desc"));

    new ColorField(this.contentEl, {
      name:         I18N("field.color.name"),
      desc:         I18N("field.color.desc"),
      opacityName:  I18N("field.color.alpha.name"),
      opacityDesc:  I18N("field.color.alpha.desc"),
      defaultColor: "var(--link-color)",
      color:        this.draft.color,
      opacity:      this.draft.colorOpacity,
      onChange:     (color, colorOpacity) => { Object.assign(this.draft, { color, colorOpacity }); }
    });

    new ColorField(this.contentEl, {
      name:         I18N("field.background.name"),
      desc:         I18N("field.background.desc"),
      opacityName:  I18N("field.background.alpha.name"),
      opacityDesc:  I18N("field.background.alpha.desc"),
      defaultColor: "var(--background-primary)",
      color:        this.draft.background,
      opacity:      this.draft.backgroundOpacity,
      onChange:     (background, backgroundOpacity) => { Object.assign(this.draft, { background, backgroundOpacity }); }
    });

    new Setting(this.contentEl)
      .setName(I18N("field.underline.name"))
      .setDesc(I18N("field.underline.desc"))
      .addToggle(toggle => { toggle.setValue(this.draft.underline).onChange(value => { this.draft.underline = value; }); });

    if (Platform.isMobile) {
      new Setting(this.contentEl).addButton(button => { button.setButtonText(I18N("button.discard")).onClick(() => { this.finish(); }); });
    }

    // Obsidian closes the dialog together with its window; it must not stay open then
    this.containerEl.win.addEventListener("pagehide", () => { this.isWindowClosing = true; }, { signal: this.listeners.signal });
  }

  /**
   *  Removes the fields and the listener at the window. Obsidian calls this when
   *  the dialog was closed.
   *
   *  @issues #7
   */
  override onClose(): void {
    this.listeners.abort();
    this.contentEl.empty();
  }

  /**
   *  Saves the link type and closes the dialog. With a problem, the dialog shows it
   *  and stays open. Obsidian calls this for the close button and for a click
   *  next to the dialog.
   *
   *  @issues #7
   */
  override close(): void {
    if (this.isDone) return;

    const canSave = this.isValid();

    if ((!canSave) && (!this.isWindowClosing)) {
      this.showProblems();
      return;
    }

    this.finish();
    if (canSave) this.onSave(this.draft);
  }

  /**
   *  Tells whether a swipe may close the dialog; with a problem, the dialog shows
   *  it. Obsidian calls this method on phones before it moves the dialog out of
   *  the screen, but does not document it: without the call, the dialog would
   *  stay open there, where nobody can see it.
   *
   *  @returns `true` if the link type can be saved.
   *
   *  @issues #7
   */
  canDismiss(): boolean {
    if (this.isValid()) return true;

    this.showProblems();
    return false;
  }

  /**
   *  Discards the changes. Obsidian calls this method for Escape, but does not
   *  document it: without the call, Escape would work like the close button.
   *
   *  @param event - The key press; it is ignored if something else handled it.
   *
   *  @issues #7
   */
  onEscapeKey(event: KeyboardEvent): void {
    if (event.defaultPrevented) return;

    event.preventDefault();
    this.finish();
  }

  /**
   *  Tells whether the link type can be saved.
   *
   *  @returns `true` if no field has a problem.
   *
   *  @issues #7
   */
  private isValid(): boolean {
    return Object.keys(checkMapping(this.draft, this.others)).length === 0;
  }

  /**
   *  Closes the dialog without a check.
   *
   *  @issues #7
   */
  private finish(): void {
    this.isDone = true;
    super.close();
  }

  /**
   *  Adds a text field that takes the whole width.
   *
   *  @param field - The field of the link type.
   *  @param name - The name of the setting.
   *  @param desc - The description of the setting.
   *
   *  @issues #7
   */
  private addTextField(field: TextField, name: string, desc: string): void {
    const setting = new Setting(this.contentEl).setName(name).setDesc(desc);
    setting.addText(text => {
      text.setValue(this.draft[field]).onChange(value => { this.change(field, value); });
      this.addProblem(field, setting, text.inputEl);
    });
  }

  /**
   *  Adds a field for a single character or emoji: a new one replaces the old one.
   *
   *  @param field - The field of the link type.
   *  @param name - The name of the setting.
   *  @param desc - The description of the setting.
   *
   *  @issues #7
   */
  private addCharacterField(field: TextField, name: string, desc: string): void {
    const setting = new Setting(this.contentEl).setName(name).setDesc(desc);
    setting.addText(text => {
      const { inputEl } = text.setValue(this.draft[field]);

      /**
       *  Keeps only the character that was typed last.
       *
       *  @issues #7
       */
      const keepTyped = (): void => {
        const character = typedCharacter(inputEl.value, inputEl.selectionEnd);
        if (character !== inputEl.value) text.setValue(character);
        this.change(field, character);
      };

      // an input method that still composes the character must not be interrupted
      inputEl.addEventListener("input", event => { if (!(("isComposing" in event) && event.isComposing)) keepTyped(); });
      inputEl.addEventListener("compositionend", keepTyped);

      this.addProblem(field, setting, inputEl);
    });
  }

  /**
   *  Adds the line below a field that shows its problem.
   *
   *  @param field - The field of the link type.
   *  @param setting - The setting that holds the field.
   *  @param inputEl - The element that gets the focus if there is a problem.
   *
   *  @issues #7
   */
  private addProblem(field: TextField, setting: Setting, inputEl: HTMLInputElement): void {
    setting.settingEl.addClass("smartlink-field");
    this.fields.set(field, { inputEl, problemEl: setting.settingEl.createDiv({ cls: "smartlink-problem" }) });
  }

  /**
   *  Changes the copy of the link type; an old problem of the field no longer applies.
   *
   *  @param field - The field of the link type.
   *  @param value - The new text.
   *
   *  @issues #7
   */
  private change(field: TextField, value: string): void {
    this.draft[field] = value;
    this.fields.get(field)?.problemEl.empty();
  }

  /**
   *  Shows every problem at its field and moves the focus to the first one.
   *
   *  @issues #7
   */
  private showProblems(): void {
    const problems = checkMapping(this.draft, this.others);

    // from the last field to the first one, so that the first one keeps the focus
    Array.from(this.fields).reverse().forEach(([field, { inputEl, problemEl }]) => {
      const problem = problems[field];
      problemEl.setText(problem ? I18N(problem) : "");
      if (problem) inputEl.focus();
    });
  }
}
