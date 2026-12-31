/**
 *  src/lib/ui/SmartLinkSettingTab.ts: ts-notes-smart-link-decorator
 *
 *  The settings page of the plugin.
 *
 *  @module ts-notes-smart-link-decorator/ui/SmartLinkSettingTab
 *
 *//*
 *  Issues:
 *  - #7 Use the ts-obsidian packages for settings, translations and logging
 *
 *  © 2026, db-developer.
 *  Licensed under the MIT license.
 *
 *  Contributors: db-developer
 *
 *  Distributed  WITHOUT  ANY WARRANTY;  without  even the  implied
 *  warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */
import      { App,
              Plugin                       } from "obsidian";
import      { PluginSettingsTabWithSubTabs } from "ts-obsidian-ui-settings";
import type { PluginWithSettings           } from "ts-obsidian-plugin";
import type { SmartLinkSettings            } from "../settings/SmartLinkSettings";
import      { LinkTypesSubTab              } from "./LinkTypesSubTab";

// The tabs of the settings page.
interface SubTabIds { types: true }

/**
 *  The settings page with one tab for the link types.
 */
export class SmartLinkSettingTab extends PluginSettingsTabWithSubTabs<SmartLinkSettings, SubTabIds> {
  /**
   *  Creates the settings page with its tab.
   *
   *  @param app - The app of Obsidian.
   *  @param plugin - The plugin the settings belong to.
   *  @param onShow - Gets the document of the page whenever it is opened. Obsidian
   *    can show the settings in a window of their own, which is new every time and
   *    does not fire `window-open`.
   *
   *  @issues #7
   */
  constructor(app: App, plugin: Plugin & PluginWithSettings<SmartLinkSettings>, private readonly onShow: (doc: Document) => void) {
    super(app, plugin, { types: new LinkTypesSubTab() }, "types");
  }

  /**
   *  Reports the document of the page to `onShow`, before the page is rendered.
   *
   *  @issues #7
   */
  protected override onOpen(): void { this.onShow(this.containerEl.ownerDocument); }
}
