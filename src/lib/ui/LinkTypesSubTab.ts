/**
 *  src/lib/ui/LinkTypesSubTab.ts: ts-notes-smart-link-decorator
 *
 *  Tab with the table of the link types.
 *
 *  @module ts-notes-smart-link-decorator/ui/LinkTypesSubTab
 *
 *//*
 *  Issues:
 *  - #7 Use the ts-obsidian packages for settings, translations and logging
 *
 *  © 2025 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import      { ExtraButtonComponent,
              Setting              } from "obsidian";
import type { PluginSettingsRenderContext,
              PluginSettingsSubTab } from "ts-obsidian-ui-settings";
import      { I18N                 } from "../i18n";
import      { createMapping        } from "../settings/SmartLinkSettings";
import type { SmartLinkSettings    } from "../settings/SmartLinkSettings";
import type { PrefixMapping        } from "../types/PrefixMapping";
import      { LinkTypeModal        } from "./LinkTypeModal";
import      { save                 } from "./save";

// What the tab gets to show itself: its element, the settings and how to save them.
type Context = PluginSettingsRenderContext<SmartLinkSettings>;

/**
 *  The table: prefix and name of every link type, and how its links are displayed.
 */
export class LinkTypesSubTab implements PluginSettingsSubTab<SmartLinkSettings> {
  /**
   *  The title of the tab.
   *
   *  @returns The title in the language of Obsidian.
   *
   *  @issues #7
   */
  get header(): string { return I18N("tab.types"); }

  /**
   *  Shows the table and the button for a new link type. What the tab showed before
   *  is replaced.
   *
   *  @param context - The element of the tab, the settings and how to save them.
   *
   *  @issues #7
   */
  render(context: Context): void {
    const { containerEl, settings } = context;

    containerEl.empty();
    containerEl.createEl("p", { cls: "setting-item-description", text: I18N("types.intro") });

    const table = containerEl.createEl("table", { cls: "smartlink-table" });
    const head  = table.createEl("thead").createEl("tr");
    head.createEl("th", { text: I18N("types.column.prefix") });
    head.createEl("th", { text: I18N("types.column.name") });
    head.createEl("th", { text: I18N("types.column.display") });
    head.createEl("th");

    const body = table.createEl("tbody");
    settings.mappings.forEach((mapping, index) => { this.renderRow(context, body.createEl("tr"), mapping, index); });

    new Setting(containerEl)
      .addButton(button => {
        button.setButtonText(I18N("button.add")).setCta().onClick(() => { this.edit(context, createMapping(), settings.mappings.length); });
      });
  }

  /**
   *  Fills a row: prefix, name, an example link and the buttons to edit and remove
   *  the link type.
   *
   *  @param context - The element of the tab, the settings and how to save them.
   *  @param row - The empty table row.
   *  @param mapping - The link type to show.
   *  @param index - The position of the link type in the settings.
   *
   *  @issues #7
   */
  private renderRow(context: Context, row: HTMLElement, mapping: PrefixMapping, index: number): void {
    row.createEl("td").createEl("code", { text: mapping.prefix });
    row.createEl("td", { text: mapping.linkType });
    this.renderExample(row.createEl("td"), mapping);

    const buttons = row.createEl("td", { cls: "smartlink-buttons" });
    new ExtraButtonComponent(buttons).setIcon("pencil").setTooltip(I18N("button.edit"))
      .onClick(() => { this.edit(context, mapping, index); });
    new ExtraButtonComponent(buttons).setIcon("trash-2").setTooltip(I18N("button.remove"))
      .onClick(() => { this.change(context, index); });
  }

  /**
   *  Builds a link like the reading view does. The CSS of the link types applies to
   *  it as to every note, so the example shows the real display.
   *
   *  @param cell - The table cell for the example.
   *  @param mapping - The link type to show.
   *
   *  @issues #7
   */
  private renderExample(cell: HTMLElement, { emoji, linkType }: PrefixMapping): void {
    cell.createDiv({ cls: "markdown-rendered smartlink-example" })
      .createSpan({ attr: { "data-sld-type": linkType } })
      .createEl("a", { cls: "internal-link", text: `${emoji}${I18N("types.example")}` });
  }

  /**
   *  Opens the dialog for the link type at the index, or for a new one at the end.
   *
   *  @param context - The element of the tab, the settings and how to save them.
   *  @param mapping - The link type to edit; the dialog changes only a copy.
   *  @param index - The position of the link type in the settings.
   *
   *  @issues #7
   */
  private edit(context: Context, mapping: PrefixMapping, index: number): void {
    const others = context.settings.mappings.filter((_, other) => other !== index).map(({ prefix }) => prefix);
    new LinkTypeModal(context.plugin.app, mapping, others, result => { this.change(context, index, result); }).open();
  }

  /**
   *  Replaces the link type at the index, or removes it if there is no new one. Then
   *  saves the settings and shows the table again.
   *
   *  @param context - The element of the tab, the settings and how to save them.
   *  @param index - The position of the link type in the settings.
   *  @param replacement - The new link type; none to remove the old one.
   *
   *  @issues #7
   */
  private change(context: Context, index: number, ...replacement: PrefixMapping[]): void {
    context.settings.mappings.splice(index, 1, ...replacement);
    save(() => context.saveSettings());
    this.render(context);
  }
}
