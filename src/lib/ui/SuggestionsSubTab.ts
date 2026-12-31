/**
 *  src/lib/ui/SuggestionsSubTab.ts: ts-notes-smart-link-decorator
 *
 *  The tab with the settings of the suggestion list.
 *
 *  @module ts-notes-smart-link-decorator/ui/SuggestionsSubTab
 *
 *//*
 *  Issues:
 *  - #20 Add a setting for the number of characters before aliases are suggested
 *
 *  © 2025 - 2027, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import      { Setting              } from "obsidian";
import type { PluginSettingsRenderContext,
              PluginSettingsSubTab } from "ts-obsidian-ui-settings";
import      { I18N                 } from "../i18n";
import      { ALIASMINLENGTHS      } from "../settings/SmartLinkSettings";
import type { SmartLinkSettings    } from "../settings/SmartLinkSettings";
import      { toAliasMinLength     } from "../settings/convert";
import      { save                 } from "./save";

/**
 *  The number of characters after which aliases are suggested, for all link types.
 */
export class SuggestionsSubTab implements PluginSettingsSubTab<SmartLinkSettings> {
  /**
   *  The title of the tab.
   *
   *  @returns The title in the language of Obsidian.
   *
   *  @issues #20
   */
  get header(): string { return I18N("tab.suggestions"); }

  /**
   *  Shows the select box. Every change is saved at once. What the tab showed before
   *  is replaced.
   *
   *  @param context - The element of the tab, the settings and how to save them.
   *
   *  @issues #20
   */
  render(context: PluginSettingsRenderContext<SmartLinkSettings>): void {
    const { containerEl, settings } = context;

    containerEl.empty();
    new Setting(containerEl)
      .setName(I18N("suggestions.aliases.name"))
      .setDesc(I18N("suggestions.aliases.desc"))
      .addDropdown(dropdown => {
        ALIASMINLENGTHS.forEach(length => { dropdown.addOption(String(length), I18N(`suggestions.aliases.${length}`)); });
        dropdown.setValue(String(settings.aliasMinLength)).onChange(value => {
          settings.aliasMinLength = toAliasMinLength(Number(value));
          save(() => context.saveSettings());
        });
      });
  }
}
